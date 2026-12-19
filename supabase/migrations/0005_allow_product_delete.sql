-- Let the store owner delete a product that has past orders.
-- order_items already keeps its own copy of name, image, size, colour and price,
-- so order history stays intact when the variant row is removed.
ALTER TABLE public.order_items
  DROP CONSTRAINT IF EXISTS order_items_product_variant_id_fkey;
ALTER TABLE public.order_items
  ADD CONSTRAINT order_items_product_variant_id_fkey
  FOREIGN KEY (product_variant_id) REFERENCES public.product_variants(id) ON DELETE SET NULL;
