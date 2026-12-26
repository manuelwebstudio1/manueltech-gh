export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-48 rounded-full bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-28 rounded-3xl bg-white shadow-sm" />
        ))}
      </div>
      <div className="h-80 rounded-3xl bg-white shadow-sm" />
    </div>
  );
}
