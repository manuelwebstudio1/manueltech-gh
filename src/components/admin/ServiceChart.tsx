"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function ServiceChart({ data }: { data: { name: string; count: number }[] }) {
  if (!data.length) {
    return <p className="py-10 text-center text-sm text-[#64748B]">No service requests yet.</p>;
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: 8, right: 8, top: 12, bottom: 24 }}>
          <CartesianGrid stroke="#E2E8F0" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: "#64748B", fontSize: 11 }} interval={0} angle={-18} textAnchor="end" height={60} />
          <YAxis allowDecimals={false} tick={{ fill: "#64748B", fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="count" fill="#2563EB" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
