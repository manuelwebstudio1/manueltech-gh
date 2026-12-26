import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <h1 className="font-heading text-2xl font-extrabold">That record was not found</h1>
      <p className="mt-2 text-sm text-[#64748B]">It may have been deleted, or the link is no longer valid.</p>
      <Link href="/admin" className="mt-6 inline-flex rounded-full bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white">
        Back to overview
      </Link>
    </div>
  );
}
