import React from 'react';
import { ProductGridSkeleton } from '@/components/ProductSkeleton';

export default function ShopLoading() {
  return (
    <div className="bg-canvas min-h-screen text-ink py-12" aria-busy="true">
      <div className="vortx-container space-y-10">
        <div className="space-y-3 border-b border-hairline pb-8">
          <div className="h-9 w-56 rounded-md bg-muted animate-shimmer" />
          <div className="h-4 w-80 rounded bg-muted animate-shimmer" />
        </div>
        <ProductGridSkeleton count={6} />
      </div>
    </div>
  );
}
