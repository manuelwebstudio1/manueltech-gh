import "server-only";

import { getSupabaseServiceClient } from "@/lib/supabase/service";

export interface NewEnquiryInput {
  full_name: string;
  email: string;
  phone?: string;
  business_name?: string;
  service_required?: string;
  project_budget?: string;
  project_description: string;
  source: "contact" | "project";
}

export async function saveEnquiry(input: NewEnquiryInput) {
  const supabase = getSupabaseServiceClient();

  if (!supabase) {
    return { ok: false as const, message: "The enquiry database is not configured." };
  }

  const email = input.email.trim().toLowerCase();
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();

  try {
    const { data: recent, error: lookupError } = await supabase
      .from("enquiries")
      .select("id")
      .eq("email", email)
      .eq("project_description", input.project_description)
      .gte("created_at", since)
      .limit(1);

    if (!lookupError && recent?.length) {
      return { ok: true as const, duplicate: true as const };
    }
  } catch (error) {
    console.error("Enquiry duplicate check failed", error);
  }

  try {
    const { error } = await supabase.from("enquiries").insert({
      full_name: input.full_name,
      email,
      phone: input.phone ?? "",
      business_name: input.business_name ?? "",
      service_required: input.service_required ?? "",
      project_budget: input.project_budget ?? "",
      project_description: input.project_description,
      status: "new",
      source: input.source,
    });

    if (error) {
      console.error("Enquiry insert failed", error.message);
      return { ok: false as const, message: "The enquiry could not be saved." };
    }

    return { ok: true as const, duplicate: false as const };
  } catch (error) {
    console.error("Enquiry save threw", error);
    return { ok: false as const, message: "The enquiry could not be saved." };
  }
}
