export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-8 py-16" aria-busy="true" aria-label="جاري التحميل">
      <div className="skeleton mb-6 h-9 w-64 rounded-xl" />
      <div className="skeleton mb-10 h-4 w-40 rounded-lg" />
      <BookGridSkeleton />
    </div>
  );
}

export function BookCardSkeleton() {
  return (
    <div className="flex h-full flex-col gap-2.5 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-4" aria-hidden="true">
      <div className="skeleton aspect-3/4 rounded-2xl" />
      <div className="skeleton h-4 w-16 rounded-full" />
      <div className="skeleton h-4 w-full rounded-lg" />
      <div className="skeleton h-3 w-2/3 rounded-lg" />
      <div className="mt-auto flex items-center justify-between pt-1.5">
        <div className="skeleton h-5 w-14 rounded-lg" />
        <div className="skeleton size-8 rounded-xl" />
      </div>
    </div>
  );
}

export function BookGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <BookCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function TableRowSkeleton({ columns = 6 }: { columns?: number }) {
  return (
    <div className="grid gap-2.5 border-t border-[var(--surface-border)] px-4.5 py-3.5" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }} aria-hidden="true">
      {Array.from({ length: columns }).map((_, i) => (
        <div key={i} className="skeleton h-4 w-full rounded-lg" />
      ))}
    </div>
  );
}
