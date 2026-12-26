import { notFound } from "next/navigation";
import { addEnquiryNoteAction, deleteEnquiryAction, updateEnquiryAction } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { EnquiryBadge } from "@/components/admin/StatusBadge";
import { enquiryStatuses, enquiryStatusLabel, formatDateTime } from "@/lib/admin/labels";
import { getEnquiry, getEnquiryNotes } from "@/lib/admin/queries";

export default async function EnquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const enquiry = await getEnquiry(id);
  if (!enquiry) {
    notFound();
  }

  const notes = await getEnquiryNotes(id);

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <section className={`rounded-3xl border bg-white p-6 shadow-sm ${enquiry.status === "new" ? "border-blue-200" : "border-slate-200"}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-[#2563EB] uppercase">Enquiry</p>
            <h1 className="mt-2 font-heading text-3xl font-extrabold">{enquiry.full_name}</h1>
            <p className="mt-1 text-sm text-[#64748B]">{formatDateTime(enquiry.created_at)}</p>
          </div>
          <EnquiryBadge status={enquiry.status} />
        </div>

        <AdminForm action={updateEnquiryAction} className="mt-8 grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="id" value={enquiry.id} />
          <Field name="full_name" label="Full name" defaultValue={enquiry.full_name} />
          <Field name="email" label="Email address" defaultValue={enquiry.email} type="email" />
          <Field name="phone" label="Phone number" defaultValue={enquiry.phone ?? ""} />
          <Field name="business_name" label="Business name" defaultValue={enquiry.business_name ?? ""} />
          <Field name="service_required" label="Service required" defaultValue={enquiry.service_required ?? ""} />
          <Field name="project_budget" label="Project budget" defaultValue={enquiry.project_budget ?? ""} />
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium">Project description</span>
            <textarea name="project_description" rows={6} defaultValue={enquiry.project_description} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Status</span>
            <select name="status" defaultValue={enquiry.status} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm">
              {enquiryStatuses.map((status) => (
                <option key={status} value={status}>
                  {enquiryStatusLabel[status]}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <button type="submit" className="h-11 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white">
              Save changes
            </button>
          </div>
        </AdminForm>

        <form action={deleteEnquiryAction} className="mt-6 border-t border-slate-100 pt-4">
          <input type="hidden" name="id" value={enquiry.id} />
          <ConfirmButton
            label="Delete enquiry"
            message="Delete this enquiry permanently?"
            className="text-sm font-semibold text-rose-600"
          />
        </form>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-heading text-xl font-bold">Internal notes</h2>
        <AdminForm action={addEnquiryNoteAction} className="mt-4 space-y-3">
          <input type="hidden" name="enquiry_id" value={enquiry.id} />
          <textarea name="body" rows={4} required placeholder="Add a private note" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" />
          <button type="submit" className="rounded-xl bg-[#0B1220] px-4 py-2 text-sm font-semibold text-white">
            Add note
          </button>
        </AdminForm>
        <ul className="mt-6 space-y-3">
          {notes.length === 0 ? <li className="text-sm text-[#64748B]">No notes yet.</li> : null}
          {notes.map((note) => (
            <li key={note.id} className="rounded-2xl bg-[#F8FAFC] px-4 py-3">
              <p className="text-sm leading-6 text-[#0B1220]">{note.body}</p>
              <p className="mt-1 text-xs text-[#64748B]">{formatDateTime(note.created_at)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Field({
  name,
  label,
  defaultValue,
  type = "text",
}: {
  name: string;
  label: string;
  defaultValue: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <input name={name} type={type} defaultValue={defaultValue} className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm" />
    </label>
  );
}
