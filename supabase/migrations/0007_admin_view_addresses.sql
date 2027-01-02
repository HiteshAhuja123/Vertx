-- VORTX: Allow admins to view customer shipping/billing addresses on the /admin dashboard.
-- Run once in the Supabase SQL Editor (idempotent -- safe to run more than once).

DROP POLICY IF EXISTS "Admins can view all addresses" ON public.addresses;
CREATE POLICY "Admins can view all addresses" ON public.addresses
  FOR SELECT
  TO authenticated
  USING ((SELECT public.is_admin()));

-- Supporting indexes for admin lookups and RLS filters
CREATE INDEX IF NOT EXISTS addresses_user_id_idx ON public.addresses (user_id);
CREATE INDEX IF NOT EXISTS orders_user_id_idx ON public.orders (user_id);
CREATE INDEX IF NOT EXISTS orders_shipping_address_id_idx ON public.orders (shipping_address_id);
