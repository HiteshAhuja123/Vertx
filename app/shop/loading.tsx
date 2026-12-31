import React from 'react';
import { ProductGridSkeleton } from '@/components/ProductSkeleton';

export default function ShopLoading() {
  return (
    <div className="bg-vortx-black min-h-screen text-vortx-white py-12" aria-busy="true">
      <div className="vortx-container space-y-10">
        <div className="space-y-3 border-b border-vortx-white/10 pb-8">
          <div className="h-3 w-36 bg-vortx-white/10 animate-shimmer" />
          <div className="h-10 w-72 bg-vortx-white/15 animate-shimmer" />
        </div>
        <ProductGridSkeleton count={6} columns={3} />
      </div>
    </div>
  );
}
