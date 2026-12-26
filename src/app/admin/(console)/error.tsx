"use client";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <h1 className="font-heading text-2xl font-extrabold">The console could not load</h1>
      <p className="mt-2 text-sm text-[#64748B]">Check the Supabase connection and try again.</p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-full bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white"
      >
        Retry
      </button>
    </div>
  );
}
