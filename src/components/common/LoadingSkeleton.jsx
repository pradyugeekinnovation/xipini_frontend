import React from 'react';

export function ProductCardSkeleton() {
  return (
    <div className="border border-champagne/60 bg-ivory p-2">
      <div className="aspect-[3/4] w-full skeleton-shimmer" />
      <div className="pt-3 space-y-2 px-1 pb-2">
        <div className="h-3 w-24 skeleton-shimmer" />
        <div className="h-4 w-4/5 skeleton-shimmer" />
        <div className="h-4 w-1/3 skeleton-shimmer" />
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="border border-champagne bg-white p-5 space-y-3">
      <div className="h-3 w-24 skeleton-shimmer" />
      <div className="h-7 w-32 skeleton-shimmer" />
      <div className="h-3 w-20 skeleton-shimmer" />
    </div>
  );
}
