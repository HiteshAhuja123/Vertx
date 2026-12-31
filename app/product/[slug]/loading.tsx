import React from 'react';

export default function ProductDetailLoading() {
  return (
    <div className="bg-vortx-black min-h-screen text-vortx-white pb-24 sm:pb-16" aria-busy="true">
      <div className="vortx-container py-8 sm:py-10">
        <div className="h-3 w-52 bg-vortx-white/10 animate-shimmer mb-8" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            <div className="flex sm:flex-col gap-2.5 sm:w-20">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="w-16 h-20 sm:w-20 sm:h-24 border border-vortx-white/10 bg-vortx-dark animate-shimmer"
                />
              ))}
            </div>
            <div className="flex-1 aspect-[4/5] border border-vortx-white/10 bg-vortx-dark animate-shimmer" />
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3 border-b border-vortx-white/10 pb-6">
              <div className="h-3 w-28 bg-vortx-white/10 animate-shimmer" />
              <div className="h-10 w-4/5 bg-vortx-white/15 animate-shimmer" />
              <div className="h-7 w-1/3 bg-vortx-white/15 animate-shimmer" />
            </div>

            <div className="space-y-2">
              <div className="h-3 w-full bg-vortx-white/10 animate-shimmer" />
              <div className="h-3 w-5/6 bg-vortx-white/10 animate-shimmer" />
            </div>

            <div className="space-y-3">
              <div className="h-3 w-24 bg-vortx-white/10 animate-shimmer" />
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-12 bg-vortx-white/10 animate-shimmer" />
                ))}
              </div>
            </div>

            <div className="h-12 w-full bg-vortx-white/15 animate-shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
}
