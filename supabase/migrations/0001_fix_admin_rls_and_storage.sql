-- VORTX security fix: close the RLS admin-policy bypass and the open storage bucket.
--
-- Problem: the "Admins can manage ..." policies on products, product_variants,
-- product_images, categories, coupons, orders, order_items, and payments were
-- created as `USING (true) WITH CHECK (true)` -- they never call the is_admin()
-- function that was defined for this purpose. Because the app only ever talks to
-- Supabase with the public anon key, this let ANY unauthenticated browser insert,
-- update, or delete products, coupons, orders, and payment rows directly.
-- The product-images storage bucket had the same problem for uploads/overwrites/deletes.
--
-- Run this once in the Supabase SQL Editor against the live project (idempotent --
-- safe to run more than once). Public read access to catalog data and images is
-- untouched; only the admin-only write policies are tightened.

DROP POLICY IF EXISTS "Admins can manage categories" ON public.categories;
CREATE POLICY "Admins can manage categories" ON public.categories
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can manage products" ON public.products;
CREATE POLICY "Admins can manage products" ON public.products
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can manage product variants" ON public.product_variants;
CREATE POLICY "Admins can manage product variants" ON public.product_variants
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can manage product images" ON public.product_images;
CREATE POLICY "Admins can manage product images" ON public.product_images
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can manage coupons" ON public.coupons;
CREATE POLICY "Admins can manage coupons" ON public.coupons
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can manage all orders" ON public.orders;
CREATE POLICY "Admins can manage all orders" ON public.orders
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can manage all order items" ON public.order_items;
CREATE POLICY "Admins can manage all order items" ON public.order_items
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can manage all payments" ON public.payments;
CREATE POLICY "Admins can manage all payments" ON public.payments
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Storage: reads on product-images stay public; writes require an admin session.
DROP POLICY IF EXISTS "Public Upload Access on product-images" ON storage.objects;
CREATE POLICY "Admins can upload product-images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

DROP POLICY IF EXISTS "Public Update Access on product-images" ON storage.objects;
CREATE POLICY "Admins can update product-images" ON storage.objects
  FOR UPDATE USING (bucket_id = 'product-images' AND public.is_admin());

DROP POLICY IF EXISTS "Public Delete Access on product-images" ON storage.objects;
CREATE POLICY "Admins can delete product-images" ON storage.objects
  FOR DELETE USING (bucket_id = 'product-images' AND public.is_admin());
