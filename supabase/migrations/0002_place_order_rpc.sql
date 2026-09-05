-- VORTX security fix: server-derived order pricing, stock, and coupon validation.
--
-- Problem: orders were written by the browser calling `.from('orders').insert(...)`
-- directly, with `total_amount` computed client-side from cart state the browser
-- fully controls. Nothing re-derived price/discount/stock server-side before the
-- row was persisted, so a tampered client could record an order at any price, and
-- `product_variants.stock` was never read or decremented, so overselling was
-- unbounded.
--
-- Fix: a SECURITY DEFINER function that recomputes everything authoritatively
-- inside Postgres from `products`/`product_variants`/`coupons`, atomically
-- decrements stock with a row lock (oversell-proof), and only then writes the
-- order/order_items/payment rows. The function runs as the authenticated caller
-- (auth.uid()), so it's called with the same anon-key client the app already
-- uses — no service-role key required.
--
-- NOTE (payment status): this function always writes payment.status = 'pending',
-- for every method including Razorpay. It intentionally does NOT accept a
-- caller-supplied "payment succeeded" flag, because this RPC is reachable
-- directly by any authenticated client via PostgREST -- accepting such a flag
-- would let a user mark their own order paid without ever paying. Flipping a
-- Razorpay order to paid/success once the payment gateway actually confirms it
-- requires a trusted, non-client-callable path (a service-role-backed webhook
-- route) -- that is tracked separately and is NOT implemented by this migration.
-- Until it exists, Razorpay orders remain 'pending' after checkout and must be
-- reconciled from the admin dashboard.
--
-- Run this once in the Supabase SQL Editor against the live project, after
-- 0001_fix_admin_rls_and_storage.sql.

CREATE OR REPLACE FUNCTION public.place_order(
  p_shipping_address_id uuid,
  p_coupon_code text,
  p_payment_method text,
  p_items jsonb -- [{ "product_variant_id": "...", "quantity": 2 }, ...]
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_subtotal numeric := 0;
  v_discount_percent int := 0;
  v_discount numeric := 0;
  v_shipping numeric := 0;
  v_total numeric := 0;
  v_order public.orders;
  v_item jsonb;
  v_qty int;
  v_row record;
  v_order_number text;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_payment_method NOT IN ('razorpay', 'cod', 'upi', 'card', 'netbanking') THEN
    RAISE EXCEPTION 'Invalid payment method';
  END IF;

  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Cart is empty';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.addresses WHERE id = p_shipping_address_id AND user_id = v_user_id
  ) THEN
    RAISE EXCEPTION 'Invalid shipping address';
  END IF;

  -- Pass 1: validate availability, lock + decrement stock, accumulate subtotal
  -- from the server-side product price (never trust a client-supplied price).
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := (v_item->>'quantity')::int;
    IF v_qty IS NULL OR v_qty <= 0 THEN
      RAISE EXCEPTION 'Invalid quantity';
    END IF;

    SELECT pv.id, pv.stock, pv.sku, p.name, p.price, p.is_in_stock, p.pre_order_available
      INTO v_row
      FROM public.product_variants pv
      JOIN public.products p ON p.id = pv.product_id
      WHERE pv.id = (v_item->>'product_variant_id')::uuid
      FOR UPDATE OF pv;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Product variant not found';
    END IF;

    IF NOT v_row.is_in_stock AND NOT v_row.pre_order_available THEN
      RAISE EXCEPTION 'Product is unavailable: %', v_row.name;
    END IF;

    IF v_row.is_in_stock THEN
      IF v_row.stock < v_qty THEN
        RAISE EXCEPTION 'Insufficient stock for %', v_row.sku;
      END IF;
      UPDATE public.product_variants SET stock = stock - v_qty WHERE id = v_row.id;
    END IF;

    v_subtotal := v_subtotal + (v_row.price * v_qty);
  END LOOP;

  -- Coupon validation, server-side and authoritative.
  IF p_coupon_code IS NOT NULL AND length(trim(p_coupon_code)) > 0 THEN
    SELECT discount_percent INTO v_discount_percent
      FROM public.coupons
      WHERE upper(code) = upper(p_coupon_code) AND is_active = true
        AND (valid_until IS NULL OR valid_until > now());
    IF v_discount_percent IS NULL THEN
      RAISE EXCEPTION 'Invalid or expired coupon';
    END IF;
  END IF;

  v_discount := round(v_subtotal * v_discount_percent / 100.0, 2);
  v_shipping := CASE WHEN (v_subtotal - v_discount) > 3000 THEN 0 ELSE 250 END;
  v_total := v_subtotal - v_discount + v_shipping;

  v_order_number := 'VX-' || to_char(now(), 'YYMMDD') || substr(replace(uuid_generate_v4()::text, '-', ''), 1, 6);

  INSERT INTO public.orders (user_id, order_number, status, total_amount, coupon_code, shipping_address_id)
  VALUES (v_user_id, v_order_number, 'pending', v_total, NULLIF(upper(p_coupon_code), ''), p_shipping_address_id)
  RETURNING * INTO v_order;

  -- Pass 2: insert denormalized order_items from the same server-side product data.
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    SELECT pv.id, pv.size, pv.color, p.name, p.price,
           (SELECT image_url FROM public.product_images WHERE product_id = p.id ORDER BY display_order LIMIT 1) AS image_url
      INTO v_row
      FROM public.product_variants pv
      JOIN public.products p ON p.id = pv.product_id
      WHERE pv.id = (v_item->>'product_variant_id')::uuid;

    INSERT INTO public.order_items (order_id, product_variant_id, product_name, image_url, size, color, quantity, unit_price)
    VALUES (v_order.id, v_row.id, v_row.name, v_row.image_url, v_row.size, v_row.color, (v_item->>'quantity')::int, v_row.price);
  END LOOP;

  INSERT INTO public.payments (order_id, method, status, amount)
  VALUES (v_order.id, p_payment_method, 'pending', v_total);

  RETURN v_order;
END;
$$;

GRANT EXECUTE ON FUNCTION public.place_order(uuid, text, text, jsonb) TO authenticated;
