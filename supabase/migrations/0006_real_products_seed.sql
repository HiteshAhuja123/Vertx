-- VORTX: Replace the 5 demo products with the real VORTX launch catalog
-- using the curated shoot photos in public/images/products/.
-- Run once in the Supabase SQL Editor (after 0005_allow_product_delete.sql).
-- Prices and opening stock (20 per size) can be edited anytime from /admin.

-- 1. Remove ALL previous demo and test products (keeps only the 4 real launch products below)
DELETE FROM public.products
WHERE id NOT IN (
  'b1111111-1111-1111-1111-111111111111',
  'b2222222-2222-2222-2222-222222222222',
  'b3333333-3333-3333-3333-333333333333',
  'b4444444-4444-4444-4444-444444444444'
);

-- 2. Insert the 4 launch products (idempotent on UUID)
INSERT INTO public.products (id, name, slug, description, price, mrp, discount_percent, badge, is_in_stock, pre_order_available, pre_order_date)
VALUES
  (
    'b1111111-1111-1111-1111-111111111111',
    'VORTX Oversized Tee',
    'vortx-oversized-tee',
    'Heavyweight dropped-shoulder oversized tee engineered for training and off-duty wear. Available in Crimson with our signature back graphic and Jet Black with the neon VORTX chest mark.',
    1499, 1999, 25, 'NEW DROP', true, false, null
  ),
  (
    'b2222222-2222-2222-2222-222222222222',
    'VORTX Relaxed Joggers',
    'vortx-relaxed-joggers',
    'Relaxed straight-leg training joggers with minimal VORTX thigh branding. Soft heavyweight fleece built for heavy sessions and recovery days alike.',
    2199, 2799, 21, 'BESTSELLER', true, false, null
  ),
  (
    'b3333333-3333-3333-3333-333333333333',
    'VORTX Cut-Sleeve Tank',
    'vortx-cut-sleeve-tank',
    'Athletic-fit cut-sleeve tank crafted for unrestricted shoulder mobility and breathable comfort during high-intensity training. Finished with subtle red Vortx chest script.',
    1199, 1599, 25, 'NEW DROP', true, false, null
  ),
  (
    'b4444444-4444-4444-4444-444444444444',
    'VORTX 2-in-1 Shorts',
    'vortx-2-in-1-shorts',
    'Lightweight four-way stretch outer shorts with a supportive built-in compression liner, side mobility slits, and zip pockets for distraction-free sessions.',
    1699, 2199, 23, 'NEW DROP', true, false, null
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  mrp = EXCLUDED.mrp,
  discount_percent = EXCLUDED.discount_percent,
  badge = EXCLUDED.badge,
  is_in_stock = EXCLUDED.is_in_stock,
  pre_order_available = EXCLUDED.pre_order_available,
  pre_order_date = EXCLUDED.pre_order_date;

-- 3. Variants: S, M, L, XL, 2XL for every product & colour
INSERT INTO public.product_variants (product_id, size, color, stock, sku)
VALUES
  -- Oversized Tee: Crimson + Jet Black
  ('b1111111-1111-1111-1111-111111111111', 'S',   'Crimson',   20, 'VX-OST-S-CRM'),
  ('b1111111-1111-1111-1111-111111111111', 'M',   'Crimson',   20, 'VX-OST-M-CRM'),
  ('b1111111-1111-1111-1111-111111111111', 'L',   'Crimson',   20, 'VX-OST-L-CRM'),
  ('b1111111-1111-1111-1111-111111111111', 'XL',  'Crimson',   20, 'VX-OST-XL-CRM'),
  ('b1111111-1111-1111-1111-111111111111', '2XL', 'Crimson',   20, 'VX-OST-2XL-CRM'),
  ('b1111111-1111-1111-1111-111111111111', 'S',   'Jet Black', 20, 'VX-OST-S-BLK'),
  ('b1111111-1111-1111-1111-111111111111', 'M',   'Jet Black', 20, 'VX-OST-M-BLK'),
  ('b1111111-1111-1111-1111-111111111111', 'L',   'Jet Black', 20, 'VX-OST-L-BLK'),
  ('b1111111-1111-1111-1111-111111111111', 'XL',  'Jet Black', 20, 'VX-OST-XL-BLK'),
  ('b1111111-1111-1111-1111-111111111111', '2XL', 'Jet Black', 20, 'VX-OST-2XL-BLK'),

  -- Relaxed Joggers: Jet Black + Sand
  ('b2222222-2222-2222-2222-222222222222', 'S',   'Jet Black', 20, 'VX-JOG-S-BLK'),
  ('b2222222-2222-2222-2222-222222222222', 'M',   'Jet Black', 20, 'VX-JOG-M-BLK'),
  ('b2222222-2222-2222-2222-222222222222', 'L',   'Jet Black', 20, 'VX-JOG-L-BLK'),
  ('b2222222-2222-2222-2222-222222222222', 'XL',  'Jet Black', 20, 'VX-JOG-XL-BLK'),
  ('b2222222-2222-2222-2222-222222222222', '2XL', 'Jet Black', 20, 'VX-JOG-2XL-BLK'),
  ('b2222222-2222-2222-2222-222222222222', 'S',   'Sand',      20, 'VX-JOG-S-SND'),
  ('b2222222-2222-2222-2222-222222222222', 'M',   'Sand',      20, 'VX-JOG-M-SND'),
  ('b2222222-2222-2222-2222-222222222222', 'L',   'Sand',      20, 'VX-JOG-L-SND'),
  ('b2222222-2222-2222-2222-222222222222', 'XL',  'Sand',      20, 'VX-JOG-XL-SND'),
  ('b2222222-2222-2222-2222-222222222222', '2XL', 'Sand',      20, 'VX-JOG-2XL-SND'),

  -- Cut-Sleeve Tank: Jet Black (2nd colour ready to add once its photos arrive)
  ('b3333333-3333-3333-3333-333333333333', 'S',   'Jet Black', 20, 'VX-CSL-S-BLK'),
  ('b3333333-3333-3333-3333-333333333333', 'M',   'Jet Black', 20, 'VX-CSL-M-BLK'),
  ('b3333333-3333-3333-3333-333333333333', 'L',   'Jet Black', 20, 'VX-CSL-L-BLK'),
  ('b3333333-3333-3333-3333-333333333333', 'XL',  'Jet Black', 20, 'VX-CSL-XL-BLK'),
  ('b3333333-3333-3333-3333-333333333333', '2XL', 'Jet Black', 20, 'VX-CSL-2XL-BLK'),

  -- 2-in-1 Shorts: Jet Black (2nd colour + shoot photos ready to add once received)
  ('b4444444-4444-4444-4444-444444444444', 'S',   'Jet Black', 20, 'VX-2N1-S-BLK'),
  ('b4444444-4444-4444-4444-444444444444', 'M',   'Jet Black', 20, 'VX-2N1-M-BLK'),
  ('b4444444-4444-4444-4444-444444444444', 'L',   'Jet Black', 20, 'VX-2N1-L-BLK'),
  ('b4444444-4444-4444-4444-444444444444', 'XL',  'Jet Black', 20, 'VX-2N1-XL-BLK'),
  ('b4444444-4444-4444-4444-444444444444', '2XL', 'Jet Black', 20, 'VX-2N1-2XL-BLK')
ON CONFLICT (sku) DO NOTHING;

-- 4. Product images (clear & re-insert for these 4 products so re-runs don't duplicate)
DELETE FROM public.product_images
WHERE product_id IN (
  'b1111111-1111-1111-1111-111111111111',
  'b2222222-2222-2222-2222-222222222222',
  'b3333333-3333-3333-3333-333333333333',
  'b4444444-4444-4444-4444-444444444444'
);

INSERT INTO public.product_images (product_id, image_url, display_order)
VALUES
  -- Oversized Tee
  ('b1111111-1111-1111-1111-111111111111', '/images/products/oversized-tee-crimson-1.jpg', 0),
  ('b1111111-1111-1111-1111-111111111111', '/images/products/oversized-tee-crimson-2.jpg', 1),
  ('b1111111-1111-1111-1111-111111111111', '/images/products/oversized-tee-crimson-3.jpg', 2),
  ('b1111111-1111-1111-1111-111111111111', '/images/products/oversized-tee-crimson-4.jpg', 3),
  ('b1111111-1111-1111-1111-111111111111', '/images/products/oversized-tee-crimson-5.jpg', 4),
  ('b1111111-1111-1111-1111-111111111111', '/images/products/oversized-tee-black-1.jpg',   5),
  ('b1111111-1111-1111-1111-111111111111', '/images/products/oversized-tee-black-2.jpg',   6),
  ('b1111111-1111-1111-1111-111111111111', '/images/products/oversized-tee-black-3.jpg',   7),
  ('b1111111-1111-1111-1111-111111111111', '/images/products/oversized-tee-black-4.jpg',   8),

  -- Relaxed Joggers
  ('b2222222-2222-2222-2222-222222222222', '/images/products/joggers-black-1.jpg', 0),
  ('b2222222-2222-2222-2222-222222222222', '/images/products/joggers-black-2.jpg', 1),
  ('b2222222-2222-2222-2222-222222222222', '/images/products/joggers-black-3.jpg', 2),
  ('b2222222-2222-2222-2222-222222222222', '/images/products/joggers-sand-1.jpg',  3),
  ('b2222222-2222-2222-2222-222222222222', '/images/products/joggers-sand-2.jpg',  4),
  ('b2222222-2222-2222-2222-222222222222', '/images/products/joggers-sand-3.jpg',  5),

  -- Cut-Sleeve Tank
  ('b3333333-3333-3333-3333-333333333333', '/images/products/cut-sleeves-black-1.jpg', 0),
  ('b3333333-3333-3333-3333-333333333333', '/images/products/cut-sleeves-black-2.jpg', 1),
  ('b3333333-3333-3333-3333-333333333333', '/images/products/cut-sleeves-black-3.jpg', 2),
  ('b3333333-3333-3333-3333-333333333333', '/images/products/cut-sleeves-black-4.jpg', 3),
  ('b3333333-3333-3333-3333-333333333333', '/images/products/cut-sleeves-black-5.jpg', 4),

  -- 2-in-1 Shorts (placeholder until shoot photos arrive)
  ('b4444444-4444-4444-4444-444444444444', '/products/stealth-2-in-1-shorts.png', 0);
