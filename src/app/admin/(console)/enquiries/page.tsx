import Link from "next/link";
import { EmptyState } from "@/components/admin/EmptyState";
import { EnquiryBadge } from "@/components/admin/StatusBadge";
import { enquiryStatuses, enquiryStatusLabel, formatDateTime } from "@/lib/admin/labels";
import { getEnquiries } from "@/lib/admin/queries";

export default async function EnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; service?: string; q?: string }>;
}) {
  const params = await searchParams;
  const enquiries = await getEnquiries(params);
  const services = Array.from(new Set(enquiries.map((item) => item.service_required).filter(Boolean))) as string[];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] text-[#2563EB] uppercase">Enquiries</p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">Website enquiries</h1>
      </div>

      <form className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-4 md:grid-cols-[1fr_10rem_12rem_auto]">
        <input
          name="q"
          defaultValue={params.q ?? ""}
          placeholder="Search name, email, business or phone"
          className="h-11 rounded-xl border border-slate-200 px-4 text-sm"
        />
        <select name="status" defaultValue={params.status ?? "all"} className="h-11 rounded-xl border border-slate-200 px-3 text-sm">
          <option value="all">All statuses</option>
          {enquiryStatuses.map((status) => (
            <option key={status} value={status}>
              {enquiryStatusLabel[status]}
            </option>
          ))}
        </select>
        <select name="service" defaultValue={params.service ?? "all"} className="h-11 rounded-xl border border-slate-200 px-3 text-sm">
          <option value="all">All services</option>
          {services.map((service) => (
            <option key={service} value={service}>
              {service}
            </option>
          ))}
        </select>
        <button type="submit" className="h-11 rounded-xl bg-[#0B1220] px-4 text-sm font-semibold text-white">
          Filter
        </button>
      </form>

      {enquiries.length === 0 ? (
        <EmptyState title="No matching enquiries" description="When someone submits the contact or project form, the record will appear here." />
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[#F8FAFC] text-[#64748B]">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((item) => (
                <tr key={item.id} className={item.status === "new" ? "bg-blue-50/70" : "border-t border-slate-100"}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/enquiries/${item.id}`} className="font-semibold text-[#0B1220] hover:text-[#2563EB]">
                      {item.full_name}
                    </Link>
                    <p className="text-[#64748B]">{item.email}</p>
                  </td>
                  <td className="px-4 py-3">{item.service_required || "—"}</td>
                  <td className="px-4 py-3">
                    <EnquiryBadge status={item.status} />
                  </td>
                  <td className="px-4 py-3 text-[#64748B]">{formatDateTime(item.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
