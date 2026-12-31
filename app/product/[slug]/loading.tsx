import React from 'react';

export default function ProductDetailLoading() {
  return (
    <div className="bg-canvas min-h-screen text-ink pb-24 sm:pb-16" aria-busy="true">
      <div className="vortx-container py-8 sm:py-10">
        <div className="h-3.5 w-52 rounded bg-muted animate-shimmer mb-8" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            <div className="flex sm:flex-col gap-2.5 sm:w-20">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="w-16 h-20 sm:w-20 sm:h-24 rounded-md bg-muted animate-shimmer"
                />
              ))}
            </div>
            <div className="flex-1 aspect-[4/5] rounded-xl bg-muted animate-shimmer" />
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3 border-b border-hairline pb-6">
              <div className="h-3.5 w-28 rounded bg-muted animate-shimmer" />
              <div className="h-9 w-4/5 rounded-md bg-muted animate-shimmer" />
              <div className="h-7 w-1/3 rounded bg-muted animate-shimmer" />
            </div>

            <div className="space-y-2">
              <div className="h-3.5 w-full rounded bg-muted animate-shimmer" />
              <div className="h-3.5 w-5/6 rounded bg-muted animate-shimmer" />
            </div>

            <div className="space-y-3">
              <div className="h-3.5 w-24 rounded bg-muted animate-shimmer" />
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-11 rounded-lg bg-muted animate-shimmer" />
                ))}
              </div>
            </div>

            <div className="h-12 w-full rounded-lg bg-muted animate-shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
}
