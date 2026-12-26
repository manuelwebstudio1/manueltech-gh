import { deleteClientAction, saveClientAction } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { ClientBadge } from "@/components/admin/StatusBadge";
import { EmptyState } from "@/components/admin/EmptyState";
import { clientStatuses, clientStatusLabel, formatDate } from "@/lib/admin/labels";
import { getClientProjects, getClients } from "@/lib/admin/queries";

export default async function ClientsPage() {
  const [clients, projects] = await Promise.all([getClients(), getClientProjects()]);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] text-[#2563EB] uppercase">Clients</p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">Client directory</h1>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-heading text-xl font-bold">Add a client</h2>
        <AdminForm action={saveClientAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <input name="full_name" required placeholder="Full name" className="h-11 rounded-xl border border-slate-200 px-4 text-sm" />
          <input name="business_name" placeholder="Business name" className="h-11 rounded-xl border border-slate-200 px-4 text-sm" />
          <input name="email" type="email" required placeholder="Email" className="h-11 rounded-xl border border-slate-200 px-4 text-sm" />
          <input name="phone" placeholder="Phone" className="h-11 rounded-xl border border-slate-200 px-4 text-sm" />
          <input name="address" placeholder="Address" className="h-11 rounded-xl border border-slate-200 px-4 text-sm md:col-span-2" />
          <select name="status" defaultValue="active" className="h-11 rounded-xl border border-slate-200 px-3 text-sm">
            {clientStatuses.map((status) => (
              <option key={status} value={status}>
                {clientStatusLabel[status]}
              </option>
            ))}
          </select>
          <textarea name="notes" placeholder="Client notes" className="rounded-xl border border-slate-200 px-4 py-3 text-sm md:col-span-2" />
          <button type="submit" className="h-11 rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white">
            Save client
          </button>
        </AdminForm>
      </section>

      {clients.length === 0 ? (
        <EmptyState title="No clients yet" description="Add a client here or convert an enquiry with status Converted." />
      ) : (
        <div className="grid gap-4">
          {clients.map((client) => {
            const related = projects.filter((project) => project.client_id === client.id);
            return (
              <article key={client.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-heading text-2xl font-bold">{client.full_name}</h2>
                    <p className="text-sm text-[#64748B]">{client.business_name || "Independent"} · Added {formatDate(client.created_at)}</p>
                  </div>
                  <ClientBadge status={client.status} />
                </div>
                <p className="mt-3 text-sm text-[#64748B]">
                  {client.email} {client.phone ? `· ${client.phone}` : ""} {client.address ? `· ${client.address}` : ""}
                </p>
                {client.notes ? <p className="mt-3 text-sm">{client.notes}</p> : null}
                {related.length > 0 ? (
                  <p className="mt-3 text-sm text-[#64748B]">
                    Projects: {related.map((project) => project.name).join(", ")}
                  </p>
                ) : (
                  <p className="mt-3 text-sm text-[#64748B]">No associated projects yet.</p>
                )}
                <AdminForm action={saveClientAction} className="mt-4 grid gap-3 md:grid-cols-2">
                  <input type="hidden" name="id" value={client.id} />
                  <input name="full_name" defaultValue={client.full_name} className="h-11 rounded-xl border border-slate-200 px-4 text-sm" />
                  <input name="business_name" defaultValue={client.business_name ?? ""} className="h-11 rounded-xl border border-slate-200 px-4 text-sm" />
                  <input name="email" defaultValue={client.email} className="h-11 rounded-xl border border-slate-200 px-4 text-sm" />
                  <input name="phone" defaultValue={client.phone ?? ""} className="h-11 rounded-xl border border-slate-200 px-4 text-sm" />
                  <input name="address" defaultValue={client.address ?? ""} className="h-11 rounded-xl border border-slate-200 px-4 text-sm md:col-span-2" />
                  <select name="status" defaultValue={client.status} className="h-11 rounded-xl border border-slate-200 px-3 text-sm">
                    {clientStatuses.map((status) => (
                      <option key={status} value={status}>
                        {clientStatusLabel[status]}
                      </option>
                    ))}
                  </select>
                  <textarea name="notes" defaultValue={client.notes ?? ""} className="rounded-xl border border-slate-200 px-4 py-3 text-sm md:col-span-2" />
                  <button type="submit" className="h-11 rounded-xl bg-[#0B1220] px-4 text-sm font-semibold text-white">
                    Update client
                  </button>
                </AdminForm>
                <form action={deleteClientAction} className="mt-3">
                  <input type="hidden" name="id" value={client.id} />
                  <ConfirmButton label="Delete client" message="Delete this client and their projects?" className="text-sm font-semibold text-rose-600" />
                </form>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
