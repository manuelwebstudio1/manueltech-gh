import Link from "next/link";
import { EnquiryChart } from "@/components/admin/EnquiryChart";
import { EmptyState } from "@/components/admin/EmptyState";
import { EnquiryBadge, ProjectBadge } from "@/components/admin/StatusBadge";
import { getClientProjects, getDashboardStats, getEnquiries, getMonthlyEnquiryCounts } from "@/lib/admin/queries";
import { formatDateTime } from "@/lib/admin/labels";

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export default async function AdminOverviewPage() {
  const [stats, enquiries, projects, monthly] = await Promise.all([
    getDashboardStats(),
    getEnquiries(),
    getClientProjects(),
    getMonthlyEnquiryCounts(),
  ]);

  const months: { month: string; count: number }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = monthKey(date);
    months.push({
      month: date.toLocaleString("en-GB", { month: "short" }),
      count: monthly.filter((row) => monthKey(new Date(row.created_at)) === key).length,
    });
  }

  const cards = [
    { label: "Total Enquiries", value: stats.totalEnquiries },
    { label: "New Enquiries", value: stats.newEnquiries },
    { label: "Total Clients", value: stats.totalClients },
    { label: "Active Projects", value: stats.activeProjects },
    { label: "Completed Projects", value: stats.completedProjects },
    { label: "Conversion Rate", value: `${stats.conversionRate}%` },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-[#2563EB] uppercase">Overview</p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold">Business dashboard</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/enquiries" className="rounded-full bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white">
            Review enquiries
          </Link>
          <Link href="/admin/projects" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#0B1220] ring-1 ring-slate-200">
            Add project
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <article key={card.label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-[#64748B]">{card.label}</p>
            <p className="mt-2 font-heading text-3xl font-extrabold text-[#0B1220]">{card.value}</p>
          </article>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold">Enquiry activity</h2>
          <p className="mt-1 text-sm text-[#64748B]">Monthly submissions from the public website.</p>
          <div className="mt-4">
            <EnquiryChart data={months} />
          </div>
        </section>
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold">Quick actions</h2>
          <div className="mt-4 grid gap-3">
            <Link href="/admin/clients" className="rounded-2xl bg-[#F8FAFC] px-4 py-3 text-sm font-semibold hover:bg-blue-50">
              Add or review clients
            </Link>
            <Link href="/admin/analytics" className="rounded-2xl bg-[#F8FAFC] px-4 py-3 text-sm font-semibold hover:bg-blue-50">
              Open analytics
            </Link>
            <Link href="/admin/settings" className="rounded-2xl bg-[#F8FAFC] px-4 py-3 text-sm font-semibold hover:bg-blue-50">
              Update company details
            </Link>
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-bold">Recent enquiries</h2>
            <Link href="/admin/enquiries" className="text-sm font-semibold text-[#2563EB]">
              View all
            </Link>
          </div>
          {enquiries.length === 0 ? (
            <div className="mt-6">
              <EmptyState title="No enquiries yet" description="New website submissions will appear here automatically." />
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {enquiries.slice(0, 6).map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/admin/enquiries/${item.id}`}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3 ${item.status === "new" ? "bg-blue-50 ring-1 ring-blue-100" : "bg-[#F8FAFC]"}`}
                  >
                    <div>
                      <p className="font-semibold">{item.full_name}</p>
                      <p className="text-sm text-[#64748B]">{item.service_required || "General enquiry"}</p>
                    </div>
                    <EnquiryBadge status={item.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold">Project activity</h2>
          {projects.length === 0 ? (
            <div className="mt-6">
              <EmptyState title="No projects yet" description="Create a project and assign it to a client to start tracking delivery." />
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {projects.slice(0, 6).map((project) => (
                <li key={project.id} className="flex items-center justify-between rounded-2xl bg-[#F8FAFC] px-4 py-3">
                  <div>
                    <p className="font-semibold">{project.name}</p>
                    <p className="text-sm text-[#64748B]">{formatDateTime(project.updated_at)}</p>
                  </div>
                  <ProjectBadge status={project.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
