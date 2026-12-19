export function ProductSkeleton() {
  return (
    <div
      className="rounded-2xl border border-stone-border/70 bg-paper p-2.5 sm:p-3 flex flex-col"
      aria-hidden="true"
    >
      <div className="aspect-[3/4] w-full rounded-xl skeleton-shimmer" />
      <div className="pt-3 px-0.5 space-y-2 flex-1 flex flex-col">
        <div className="h-2.5 w-16 rounded-full skeleton-shimmer" />
        <div className="h-4 w-4/5 rounded-full skeleton-shimmer" />
        <div className="h-3 w-3/5 rounded-full skeleton-shimmer" />
        <div className="pt-2 mt-auto flex items-center justify-between">
          <div className="h-4 w-20 rounded-full skeleton-shimmer" />
          <div className="h-9 w-9 rounded-full skeleton-shimmer" />
        </div>
      </div>
    </div>
  )
}
