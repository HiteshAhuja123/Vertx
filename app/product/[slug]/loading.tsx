import React from 'react';

export default function ProductDetailLoading() {
  return (
    <div className="bg-vortx-black min-h-screen text-vortx-white pb-24 sm:pb-16" aria-busy="true">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* Breadcrumb skeleton */}
        <div className="h-3 w-48 rounded bg-vortx-white/10 animate-shimmer mb-6" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left: Product Gallery Skeleton */}
          <div className="lg:col-span-7 space-y-4">
            <div className="aspect-[4/5] w-full border border-vortx-white/10 bg-vortx-dark/40 animate-shimmer" />
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="aspect-[4/5] border border-vortx-white/10 bg-vortx-dark/40 animate-shimmer" />
              ))}
            </div>
          </div>

          {/* Right: Product Info Skeleton */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <div className="h-4 w-24 rounded bg-vortx-white/10 animate-shimmer" />
              <div className="h-9 w-4/5 rounded bg-vortx-white/15 animate-shimmer" />
              <div className="h-6 w-1/3 rounded bg-vortx-white/15 animate-shimmer" />
            </div>

            <div className="border-t border-vortx-white/10 pt-5 space-y-3">
              <div className="h-3 w-20 rounded bg-vortx-white/10 animate-shimmer" />
              <div className="flex gap-2.5">
                <div className="h-9 w-24 rounded bg-vortx-white/10 animate-shimmer" />
                <div className="h-9 w-24 rounded bg-vortx-white/10 animate-shimmer" />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <div className="h-3 w-14 rounded bg-vortx-white/10 animate-shimmer" />
                <div className="h-3 w-20 rounded bg-vortx-white/10 animate-shimmer" />
              </div>
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-11 rounded bg-vortx-white/10 animate-shimmer" />
                ))}
              </div>
            </div>

            {/* Add to Cart button skeleton */}
            <div className="h-14 w-full bg-vortx-white/15 animate-shimmer" />

            {/* Description lines skeleton */}
            <div className="border-t border-vortx-white/10 pt-5 space-y-2.5">
              <div className="h-3 w-full rounded bg-vortx-white/10 animate-shimmer" />
              <div className="h-3 w-11/12 rounded bg-vortx-white/10 animate-shimmer" />
              <div className="h-3 w-3/4 rounded bg-vortx-white/10 animate-shimmer" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
