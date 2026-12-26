import type { ClientStatus, EnquiryStatus, ProjectStatusValue } from "@/lib/admin/labels";

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
}

export interface Enquiry {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  business_name: string | null;
  service_required: string | null;
  project_budget: string | null;
  project_description: string;
  status: EnquiryStatus;
  source: "contact" | "project";
  client_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface EnquiryNote {
  id: string;
  enquiry_id: string;
  author_id: string | null;
  body: string;
  created_at: string;
}

export interface ClientRecord {
  id: string;
  full_name: string;
  business_name: string | null;
  email: string;
  phone: string | null;
  address: string | null;
  status: ClientStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClientProject {
  id: string;
  client_id: string | null;
  name: string;
  description: string | null;
  status: ProjectStatusValue;
  deadline: string | null;
  progress: number;
  created_at: string;
  updated_at: string;
  clients?: Pick<ClientRecord, "id" | "full_name" | "business_name"> | null;
}

export interface CompanySettings {
  id: number;
  company_name: string;
  business_email: string | null;
  phone: string | null;
  whatsapp: string | null;
  website_url: string | null;
  website_info: string | null;
  address: string | null;
}

export interface DashboardStats {
  totalEnquiries: number;
  newEnquiries: number;
  totalClients: number;
  activeProjects: number;
  completedProjects: number;
  conversionRate: number;
}
