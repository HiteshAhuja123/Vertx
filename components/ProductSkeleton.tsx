export function ProductSkeleton() {
  return (
    <div className="flex flex-col space-y-3">
      <div className="aspect-[4/5] w-full rounded-md bg-muted relative overflow-hidden">
        <div className="absolute inset-0 animate-shimmer" />
      </div>
      <div className="space-y-2">
        <div className="h-4 w-3/4 rounded bg-muted animate-shimmer" />
        <div className="h-3.5 w-1/3 rounded bg-muted animate-shimmer" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
      {Array.from({ length: count }).map((_, i) => (
        <ProductSkeleton key={i} />
      ))}
    </div>
  );
}
