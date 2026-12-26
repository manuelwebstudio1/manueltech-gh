import { updateSettingsAction } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { getCompanySettings } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/supabase/server-auth";

export default async function SettingsPage() {
  const [{ profile }, settings] = await Promise.all([requireAdmin(), getCompanySettings()]);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] text-[#2563EB] uppercase">Settings</p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">Company and profile</h1>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-heading text-xl font-bold">Company information</h2>
        <AdminForm action={updateSettingsAction} className="mt-4 grid gap-4 md:grid-cols-2">
          <Field name="company_name" label="Company name" defaultValue={settings?.company_name ?? "ManuelTech"} />
          <Field name="website_url" label="Website" defaultValue={settings?.website_url ?? ""} />
          <Field name="business_email" label="Business email" defaultValue={settings?.business_email ?? ""} type="email" />
          <Field name="phone" label="Phone number" defaultValue={settings?.phone ?? ""} />
          <Field name="whatsapp" label="WhatsApp number" defaultValue={settings?.whatsapp ?? ""} />
          <label className="block md:col-span-2">
            <span className="mb-1.5 block text-sm font-medium">Website information</span>
            <textarea
              name="website_info"
              rows={5}
              defaultValue={settings?.website_info ?? ""}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
            />
          </label>
          <Field name="admin_name" label="Admin name" defaultValue={profile.full_name ?? "Administrator"} />
          <p className="text-sm text-[#64748B] md:col-span-2">Signed in as {profile.email}</p>
          <button type="submit" className="h-11 rounded-xl bg-[#2563EB] px-5 text-sm font-semibold text-white">
            Save settings
          </button>
        </AdminForm>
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
