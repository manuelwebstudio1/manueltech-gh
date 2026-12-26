import { EnquiryChart } from "@/components/admin/EnquiryChart";
import { ServiceChart } from "@/components/admin/ServiceChart";
import { getClientProjects, getClients, getDashboardStats, getEnquiries, getMonthlyEnquiryCounts } from "@/lib/admin/queries";

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export default async function AnalyticsPage() {
  const [stats, enquiries, projects, clients, monthly] = await Promise.all([
    getDashboardStats(),
    getEnquiries(),
    getClientProjects(),
    getClients(),
    getMonthlyEnquiryCounts(),
  ]);

  const months: { month: string; count: number }[] = [];
  const now = new Date();
  for (let i = 11; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = monthKey(date);
    months.push({
      month: date.toLocaleString("en-GB", { month: "short" }),
      count: monthly.filter((row) => monthKey(new Date(row.created_at)) === key).length,
    });
  }

  const serviceCounts = enquiries.reduce<Record<string, number>>((acc, item) => {
    const key = item.service_required || "Unspecified";
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});
  const services = Object.entries(serviceCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const completed = projects.filter((project) => project.status === "completed").length;
  const completionRate = projects.length ? Math.round((completed / projects.length) * 100) : 0;

  const clientMonths: { month: string; count: number }[] = [];
  for (let i = 5; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = monthKey(date);
    clientMonths.push({
      month: date.toLocaleString("en-GB", { month: "short" }),
      count: clients.filter((client) => monthKey(new Date(client.created_at)) === key).length,
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] text-[#2563EB] uppercase">Analytics</p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">Performance insights</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total enquiries" value={stats.totalEnquiries} />
        <Stat label="Conversion rate" value={`${stats.conversionRate}%`} />
        <Stat label="Project completion" value={`${completionRate}%`} />
        <Stat label="Clients acquired" value={clients.length} />
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-heading text-xl font-bold">Enquiries by month</h2>
        <div className="mt-4">
          <EnquiryChart data={months} />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold">Most requested services</h2>
          <div className="mt-4">
            <ServiceChart data={services} />
          </div>
        </section>
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold">Client acquisition</h2>
          <div className="mt-4">
            <EnquiryChart data={clientMonths} />
          </div>
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-[#64748B]">{label}</p>
      <p className="mt-2 font-heading text-3xl font-extrabold">{value}</p>
    </article>
  );
}
