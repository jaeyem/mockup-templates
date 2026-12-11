/** Loading shapes that match the real layouts, so nothing jumps when the content arrives. */

function Bone({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-field bg-surface ${className}`} />;
}

export function DashboardSkeleton() {
  return (
    <div aria-hidden className="min-h-dvh bg-canvas md:flex">
      <div className="hidden w-60 shrink-0 border-r border-line bg-surface md:block" />
      <div className="flex-1">
        <div className="h-16 border-b border-line" />
        <div className="max-w-6xl px-5 pt-8 md:px-8">
          <PageSkeleton />
        </div>
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div aria-hidden>
      <Bone className="h-10 w-64" />
      <Bone className="mt-3 h-5 w-96 max-w-full" />
      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        <Bone className="h-56 lg:col-span-2" />
        <Bone className="h-56" />
        <Bone className="h-40" />
        <Bone className="h-40" />
        <Bone className="h-40" />
      </div>
    </div>
  );
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div aria-hidden>
      <Bone className="h-10 w-56" />
      <Bone className="mt-3 h-5 w-80 max-w-full" />
      <div className="mt-8 space-y-2">
        {Array.from({ length: rows }, (_, i) => (
          <Bone key={i} className="h-16" />
        ))}
      </div>
    </div>
  );
}
