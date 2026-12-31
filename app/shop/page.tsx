import React from 'react';
import { fetchSupabaseProducts } from '@/lib/supabase';
import ShopClient, { type CatalogProduct } from './ShopClient';

export const revalidate = 60;

export default async function Shop() {
  let products: CatalogProduct[] = [];

  try {
    const prods = await fetchSupabaseProducts();
    if (Array.isArray(prods)) products = prods;
  } catch {
    // Fallback loads client-side if needed
  }

  return <ShopClient initialProducts={products} />;
}
