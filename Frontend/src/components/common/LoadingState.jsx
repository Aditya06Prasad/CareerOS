export function LoadingState({ rows = 3, label = 'Loading workspace...' }) {
  return (
    <div className="card-surface p-6 space-y-4" aria-label={label}>
      <div className="h-4 w-40 bg-slate-200 rounded animate-pulse" />
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="space-y-2">
          <div className="h-3 w-full bg-slate-100 rounded animate-pulse" />
          <div className="h-3 w-4/5 bg-slate-100 rounded animate-pulse" />
        </div>
      ))}
    </div>
  );
}
