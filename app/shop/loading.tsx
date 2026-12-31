import React from 'react';
import { ProductGridSkeleton } from '@/components/ProductSkeleton';

export default function ShopLoading() {
  return (
    <div className="bg-vortx-black min-h-screen text-vortx-white py-10" aria-busy="true">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="h-8 w-48 rounded bg-vortx-white/15 animate-shimmer" />
        <ProductGridSkeleton count={4} />
      </div>
    </div>
  );
}
