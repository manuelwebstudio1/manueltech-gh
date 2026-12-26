export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
      <p className="font-heading text-xl font-bold text-[#0B1220]">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#64748B]">{description}</p>
    </div>
  );
}
