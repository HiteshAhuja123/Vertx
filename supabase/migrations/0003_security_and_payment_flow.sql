-- VORTX: security hardening + server-driven Razorpay payment flow.
-- Run once in the Supabase SQL Editor, after 0001 and 0002.

-- ---------------------------------------------------------------------------
-- 1. profiles: stop role self-escalation and stop public exposure of PII
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT USING (public.is_admin());

DROP POLICY IF EXISTS "Users can update their own profiles" ON public.profiles;
CREATE POLICY "Users can update their own profiles" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Non-admin callers can never change `role` (or `email`). service_role / SQL
-- editor sessions have auth.uid() IS NULL and are left alone.
CREATE OR REPLACE FUNCTION public.protect_profile_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    NEW.role := OLD.role;
    NEW.email := OLD.email;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_columns ON public.profiles;
CREATE TRIGGER protect_profile_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_columns();

-- ---------------------------------------------------------------------------
-- 2. orders / order_items / payments: writes only through place_order()
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can insert their own orders" ON public.orders;
DROP POLICY IF EXISTS "Users can insert their own order items" ON public.order_items;

-- ---------------------------------------------------------------------------
-- 3. coupons: no public listing; validate through an RPC instead
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can view coupons" ON public.coupons;

CREATE OR REPLACE FUNCTION public.validate_coupon(p_code text)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT discount_percent FROM public.coupons
  WHERE upper(code) = upper(trim(p_code))
    AND is_active = true
    AND (valid_until IS NULL OR valid_until > now())
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.validate_coupon(text) TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4. payments: Razorpay linkage
-- ---------------------------------------------------------------------------
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS razorpay_order_id text;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS razorpay_payment_id text;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS paid_at timestamptz;

CREATE UNIQUE INDEX IF NOT EXISTS payments_razorpay_order_id_key
  ON public.payments (razorpay_order_id) WHERE razorpay_order_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS payments_razorpay_payment_id_key
  ON public.payments (razorpay_payment_id) WHERE razorpay_payment_id IS NOT NULL;

-- Allow 'refunded' as a payment status for future refund handling.
ALTER TABLE public.payments DROP CONSTRAINT IF EXISTS payments_status_check;
ALTER TABLE public.payments ADD CONSTRAINT payments_status_check
  CHECK (status IN ('pending', 'success', 'failed', 'refunded'));

-- ---------------------------------------------------------------------------
-- 5. Trusted (service_role only) payment state transitions
-- ---------------------------------------------------------------------------

-- Marks an order paid. Idempotent. Verifies the amount Razorpay captured
-- (in paise) matches what we stored, so a mismatched payment is never accepted.
CREATE OR REPLACE FUNCTION public.mark_order_paid(
  p_razorpay_order_id text,
  p_razorpay_payment_id text,
  p_amount_paise bigint
)
RETURNS text -- 'paid' | 'already_paid' | 'not_found' | 'amount_mismatch' | 'cancelled'
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pay public.payments;
  v_order public.orders;
BEGIN
  SELECT * INTO v_pay FROM public.payments
    WHERE razorpay_order_id = p_razorpay_order_id FOR UPDATE;
  IF NOT FOUND THEN RETURN 'not_found'; END IF;

  SELECT * INTO v_order FROM public.orders WHERE id = v_pay.order_id FOR UPDATE;

  IF v_pay.status = 'success' THEN RETURN 'already_paid'; END IF;

  IF round(v_pay.amount * 100)::bigint <> p_amount_paise THEN
    RETURN 'amount_mismatch';
  END IF;

  IF v_order.status = 'cancelled' THEN
    -- Money was captured for an order we already expired/cancelled and whose
    -- stock was released. Flag it for manual refund; do not silently revive.
    UPDATE public.payments
      SET razorpay_payment_id = p_razorpay_payment_id, transaction_id = p_razorpay_payment_id
      WHERE id = v_pay.id;
    RETURN 'cancelled';
  END IF;

  UPDATE public.payments
    SET status = 'success', razorpay_payment_id = p_razorpay_payment_id,
        transaction_id = p_razorpay_payment_id, paid_at = now()
    WHERE id = v_pay.id;
  UPDATE public.orders SET status = 'paid' WHERE id = v_order.id AND status = 'pending';
  RETURN 'paid';
END;
$$;

-- Cancels an unpaid order and returns its stock. Idempotent; never touches paid orders.
CREATE OR REPLACE FUNCTION public.cancel_unpaid_order(p_order_id uuid, p_reason text DEFAULT 'failed')
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders;
  v_item record;
BEGIN
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND OR v_order.status <> 'pending' THEN RETURN false; END IF;

  IF EXISTS (SELECT 1 FROM public.payments WHERE order_id = p_order_id AND status = 'success') THEN
    RETURN false;
  END IF;

  FOR v_item IN
    SELECT oi.product_variant_id, oi.quantity, p.is_in_stock
    FROM public.order_items oi
    JOIN public.product_variants pv ON pv.id = oi.product_variant_id
    JOIN public.products p ON p.id = pv.product_id
    WHERE oi.order_id = p_order_id
  LOOP
    -- place_order only decremented stock for in-stock (non pre-order) products.
    IF v_item.is_in_stock THEN
      UPDATE public.product_variants SET stock = stock + v_item.quantity
        WHERE id = v_item.product_variant_id;
    END IF;
  END LOOP;

  UPDATE public.orders SET status = 'cancelled' WHERE id = p_order_id;
  UPDATE public.payments SET status = 'failed' WHERE order_id = p_order_id AND status = 'pending';
  RETURN true;
END;
$$;

-- Cancels online-payment orders still unpaid after p_minutes. Run on a schedule
-- (pg_cron / Vercel cron hitting /api/cron/expire-orders). COD is excluded.
CREATE OR REPLACE FUNCTION public.expire_stale_orders(p_minutes int DEFAULT 30)
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
  v_count int := 0;
BEGIN
  FOR v_id IN
    SELECT o.id FROM public.orders o
    JOIN public.payments pay ON pay.order_id = o.id
    WHERE o.status = 'pending'
      AND pay.method <> 'cod'
      AND pay.status = 'pending'
      AND o.created_at < now() - make_interval(mins => p_minutes)
  LOOP
    IF public.cancel_unpaid_order(v_id, 'expired') THEN v_count := v_count + 1; END IF;
  END LOOP;
  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.mark_order_paid(text, text, bigint) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.cancel_unpaid_order(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.expire_stale_orders(int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mark_order_paid(text, text, bigint) TO service_role;
GRANT EXECUTE ON FUNCTION public.cancel_unpaid_order(uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.expire_stale_orders(int) TO service_role;

-- A logged-in user may cancel only their own still-pending order (e.g. dismissed the
-- payment popup). Reuses the trusted function after an ownership check.
CREATE OR REPLACE FUNCTION public.cancel_my_pending_order(p_order_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.orders WHERE id = p_order_id AND user_id = auth.uid()) THEN
    RETURN false;
  END IF;
  RETURN public.cancel_unpaid_order(p_order_id, 'user_cancelled');
END;
$$;
GRANT EXECUTE ON FUNCTION public.cancel_my_pending_order(uuid) TO authenticated;

-- ---------------------------------------------------------------------------
-- 6. Remove the hardcoded auto-admin email from the signup trigger.
--    Anyone registering admin@vortx.fit used to become admin automatically.
--    Grant admin manually instead:
--      update public.profiles set role = 'admin' where email = 'owner@example.com';
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    'customer'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
