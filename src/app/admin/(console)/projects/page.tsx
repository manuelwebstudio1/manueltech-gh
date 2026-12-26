import { deleteProjectAction, saveProjectAction } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { EmptyState } from "@/components/admin/EmptyState";
import { ProjectBadge } from "@/components/admin/StatusBadge";
import { formatDate, projectStatuses, projectStatusLabel } from "@/lib/admin/labels";
import { getClientProjects, getClients } from "@/lib/admin/queries";

export default async function ProjectsPage() {
  const [projects, clients] = await Promise.all([getClientProjects(), getClients()]);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] text-[#2563EB] uppercase">Projects</p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">Delivery board</h1>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-heading text-xl font-bold">Create project</h2>
        <AdminForm action={saveProjectAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <input name="name" required placeholder="Project name" className="h-11 rounded-xl border border-slate-200 px-4 text-sm" />
          <select name="client_id" className="h-11 rounded-xl border border-slate-200 px-3 text-sm">
            <option value="">Unassigned</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.business_name || client.full_name}
              </option>
            ))}
          </select>
          <select name="status" defaultValue="planning" className="h-11 rounded-xl border border-slate-200 px-3 text-sm">
            {projectStatuses.map((status) => (
              <option key={status} value={status}>
                {projectStatusLabel[status]}
              </option>
            ))}
          </select>
          <input name="deadline" type="date" className="h-11 rounded-xl border border-slate-200 px-4 text-sm" />
          <input name="progress" type="number" min="0" max="100" defaultValue="0" className="h-11 rounded-xl border border-slate-200 px-4 text-sm" />
          <textarea name="description" placeholder="Project description" className="rounded-xl border border-slate-200 px-4 py-3 text-sm md:col-span-2" />
          <button type="submit" className="h-11 rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white">
            Create project
          </button>
        </AdminForm>
      </section>

      {projects.length === 0 ? (
        <EmptyState title="No projects yet" description="Create a project and assign it to a client to track progress and deadlines." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <article key={project.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-heading text-xl font-bold">{project.name}</h2>
                  <p className="text-sm text-[#64748B]">
                    {project.clients?.business_name || project.clients?.full_name || "Unassigned"}
                  </p>
                </div>
                <ProjectBadge status={project.status} />
              </div>
              <p className="mt-3 text-sm leading-6 text-[#64748B]">{project.description || "No description yet."}</p>
              <p className="mt-3 text-sm">Deadline: {formatDate(project.deadline)}</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-[#2563EB]" style={{ width: `${project.progress}%` }} />
              </div>
              <p className="mt-1 text-xs text-[#64748B]">{project.progress}% complete</p>
              <AdminForm action={saveProjectAction} className="mt-4 grid gap-3">
                <input type="hidden" name="id" value={project.id} />
                <input name="name" defaultValue={project.name} className="h-11 rounded-xl border border-slate-200 px-4 text-sm" />
                <select name="client_id" defaultValue={project.client_id ?? ""} className="h-11 rounded-xl border border-slate-200 px-3 text-sm">
                  <option value="">Unassigned</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.business_name || client.full_name}
                    </option>
                  ))}
                </select>
                <select name="status" defaultValue={project.status} className="h-11 rounded-xl border border-slate-200 px-3 text-sm">
                  {projectStatuses.map((status) => (
                    <option key={status} value={status}>
                      {projectStatusLabel[status]}
                    </option>
                  ))}
                </select>
                <input name="deadline" type="date" defaultValue={project.deadline ?? ""} className="h-11 rounded-xl border border-slate-200 px-4 text-sm" />
                <input name="progress" type="number" min="0" max="100" defaultValue={project.progress} className="h-11 rounded-xl border border-slate-200 px-4 text-sm" />
                <textarea name="description" defaultValue={project.description ?? ""} className="rounded-xl border border-slate-200 px-4 py-3 text-sm" />
                <button type="submit" className="h-11 rounded-xl bg-[#0B1220] px-4 text-sm font-semibold text-white">
                  Update project
                </button>
              </AdminForm>
              <form action={deleteProjectAction} className="mt-3">
                <input type="hidden" name="id" value={project.id} />
                <ConfirmButton label="Delete project" message="Delete this project?" className="text-sm font-semibold text-rose-600" />
              </form>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
