import { AdminShell } from "@/components/admin/AdminShell";
import { getNewEnquiryCount } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/supabase/server-auth";

export const instant = false;

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminConsoleLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireAdmin();
  const newCount = await getNewEnquiryCount();

  return (
    <AdminShell adminName={profile.full_name || profile.email || "Administrator"} newCount={newCount}>
      {children}
    </AdminShell>
  );
}
