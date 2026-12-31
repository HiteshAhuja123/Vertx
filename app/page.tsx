import React from 'react';
import { fetchSupabaseProducts, fetchReviews } from '@/lib/supabase';
import HomeClient, { type ReviewItem } from './HomeClient';
import type { ProductCardProduct } from '@/components/commerce/ProductCard';

export const revalidate = 60;

export default async function Home() {
  let products: ProductCardProduct[] = [];
  let reviews: ReviewItem[] = [];

  try {
    const [prods, revs] = await Promise.all([
      fetchSupabaseProducts(),
      fetchReviews(),
    ]);
    if (Array.isArray(prods)) products = prods;
    if (Array.isArray(revs)) reviews = revs;
  } catch {
    // Fallback will run client-side if server fetch fails
  }

  return <HomeClient initialProducts={products} initialReviews={reviews} />;
}
