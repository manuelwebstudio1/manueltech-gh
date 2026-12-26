import { requireAdmin } from "@/lib/supabase/server-auth";
import type {
  ClientProject,
  ClientRecord,
  CompanySettings,
  DashboardStats,
  Enquiry,
  EnquiryNote,
} from "@/lib/admin/types";

export async function getDashboardStats(): Promise<DashboardStats> {
  const { supabase } = await requireAdmin();

  const [total, newest, clients, active, completed, converted] = await Promise.all([
    supabase.from("enquiries").select("id", { count: "exact", head: true }),
    supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("clients").select("id", { count: "exact", head: true }),
    supabase.from("client_projects").select("id", { count: "exact", head: true }).in("status", ["planning", "in_progress", "under_review"]),
    supabase.from("client_projects").select("id", { count: "exact", head: true }).eq("status", "completed"),
    supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "converted"),
  ]);

  const totalEnquiries = total.count ?? 0;
  const convertedCount = converted.count ?? 0;

  return {
    totalEnquiries,
    newEnquiries: newest.count ?? 0,
    totalClients: clients.count ?? 0,
    activeProjects: active.count ?? 0,
    completedProjects: completed.count ?? 0,
    conversionRate: totalEnquiries ? Math.round((convertedCount / totalEnquiries) * 100) : 0,
  };
}

export async function getEnquiries(filters?: { status?: string; service?: string; q?: string }) {
  const { supabase } = await requireAdmin();
  let query = supabase.from("enquiries").select("*").order("created_at", { ascending: false });

  if (filters?.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  if (filters?.service && filters.service !== "all") {
    query = query.eq("service_required", filters.service);
  }

  if (filters?.q) {
    const term = filters.q.replace(/[%(),]/g, " ").trim();
    if (term) {
      query = query.or(
        `full_name.ilike.%${term}%,email.ilike.%${term}%,business_name.ilike.%${term}%,phone.ilike.%${term}%`,
      );
    }
  }

  const { data, error } = await query;
  if (error) {
    throw error;
  }

  return (data ?? []) as Enquiry[];
}

export async function getEnquiry(id: string) {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("enquiries").select("*").eq("id", id).maybeSingle();
  if (error) {
    throw error;
  }

  return data as Enquiry | null;
}

export async function getEnquiryNotes(enquiryId: string) {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("enquiry_notes")
    .select("*")
    .eq("enquiry_id", enquiryId)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as EnquiryNote[];
}

export async function getClients() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("clients").select("*").order("created_at", { ascending: false });
  if (error) {
    throw error;
  }

  return (data ?? []) as ClientRecord[];
}

export async function getClient(id: string) {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("clients").select("*").eq("id", id).maybeSingle();
  if (error) {
    throw error;
  }

  return data as ClientRecord | null;
}

export async function getClientProjects(clientId?: string) {
  const { supabase } = await requireAdmin();
  let query = supabase
    .from("client_projects")
    .select("*, clients(id, full_name, business_name)")
    .order("created_at", { ascending: false });

  if (clientId) {
    query = query.eq("client_id", clientId);
  }

  const { data, error } = await query;
  if (error) {
    throw error;
  }

  return (data ?? []) as ClientProject[];
}

export async function getSettings() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("company_settings").select("*").eq("id", 1).maybeSingle();
  if (error) {
    throw error;
  }

  return data as CompanySettings | null;
}

export async function getCompanySettings() {
  return getSettings();
}

export async function getNewEnquiryCount() {
  const { supabase } = await requireAdmin();
  const { count } = await supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new");
  return count ?? 0;
}

export async function getMonthlyEnquiryCounts() {
  const { supabase } = await requireAdmin();
  const start = new Date();
  start.setMonth(start.getMonth() - 11);
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from("enquiries")
    .select("created_at, status, service_required")
    .gte("created_at", start.toISOString());

  if (error) {
    throw error;
  }

  return data ?? [];
}
