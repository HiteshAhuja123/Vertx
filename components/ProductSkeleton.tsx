'use client';

import React from 'react';

export function ProductSkeleton() {
  return (
    <div className="flex flex-col border border-vortx-white/10 bg-vortx-dark/40 overflow-hidden">
      <div className="aspect-[4/5] w-full bg-vortx-gray-dark animate-shimmer" />
      <div className="p-4 flex-1 flex flex-col justify-between border-t border-vortx-white/10 bg-vortx-black/90 space-y-3">
        <div className="space-y-2">
          <div className="h-2.5 w-1/3 bg-vortx-white/10 animate-shimmer" />
          <div className="h-4 w-4/5 bg-vortx-white/15 animate-shimmer" />
        </div>
        <div className="flex items-center gap-2 pt-1">
          <div className="h-3.5 w-1/3 bg-vortx-white/15 animate-shimmer" />
          <div className="h-3 w-1/5 bg-vortx-white/8 animate-shimmer" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({
  count = 4,
  columns = 4,
}: {
  count?: number;
  columns?: 3 | 4;
}) {
  const gridCols =
    columns === 3 ? 'grid-cols-2 lg:grid-cols-3' : 'grid-cols-2 lg:grid-cols-4';
  return (
    <div className={`grid ${gridCols} gap-3 sm:gap-6`}>
      {Array.from({ length: count }).map((_, idx) => (
        <ProductSkeleton key={idx} />
      ))}
    </div>
  );
}
