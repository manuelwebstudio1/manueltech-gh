"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAuthClient, requireAdmin } from "@/lib/supabase/server-auth";

export async function signOutAction() {
  const supabase = await createAuthClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function updateEnquiryAction(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "new");

  const payload = {
    full_name: String(formData.get("full_name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    business_name: String(formData.get("business_name") ?? "").trim(),
    service_required: String(formData.get("service_required") ?? "").trim(),
    project_budget: String(formData.get("project_budget") ?? "").trim(),
    project_description: String(formData.get("project_description") ?? "").trim(),
    status,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from("enquiries").update(payload).eq("id", id);
  if (error) {
    return { ok: false as const, message: error.message };
  }

  if (status === "converted") {
    const { data: existing } = await supabase.from("clients").select("id").eq("email", payload.email).maybeSingle();
    let clientId = existing?.id as string | undefined;

    if (!clientId) {
      const { data: client } = await supabase
        .from("clients")
        .insert({
          full_name: payload.full_name,
          business_name: payload.business_name,
          email: payload.email,
          phone: payload.phone,
          status: "active",
          notes: "Converted from enquiry.",
        })
        .select("id")
        .single();

      clientId = client?.id;
    }

    if (clientId) {
      await supabase.from("enquiries").update({ client_id: clientId }).eq("id", id);
    }
  }

  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");
  revalidatePath(`/admin/enquiries/${id}`);
  revalidatePath("/admin/clients");
  revalidatePath("/admin/analytics");
  return { ok: true as const };
}

export async function deleteEnquiryAction(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const { error } = await supabase.from("enquiries").delete().eq("id", id);
  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");
  revalidatePath("/admin/analytics");
  redirect("/admin/enquiries");
}

export async function addEnquiryNoteAction(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const enquiryId = String(formData.get("enquiry_id") ?? "");
  const body = String(formData.get("body") ?? "").trim();

  if (!body) {
    return { ok: false as const, message: "Please write a note." };
  }

  const { error } = await supabase.from("enquiry_notes").insert({
    enquiry_id: enquiryId,
    author_id: user.id,
    body,
  });

  if (error) {
    return { ok: false as const, message: error.message };
  }

  revalidatePath(`/admin/enquiries/${enquiryId}`);
  return { ok: true as const };
}

export async function saveClientAction(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const payload = {
    full_name: String(formData.get("full_name") ?? "").trim(),
    business_name: String(formData.get("business_name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    address: String(formData.get("address") ?? "").trim(),
    status: String(formData.get("status") ?? "active"),
    notes: String(formData.get("notes") ?? "").trim(),
    updated_at: new Date().toISOString(),
  };

  if (!payload.full_name || !payload.email) {
    return { ok: false as const, message: "Name and email are required." };
  }

  const result = id
    ? await supabase.from("clients").update(payload).eq("id", id)
    : await supabase.from("clients").insert(payload);

  if (result.error) {
    return { ok: false as const, message: result.error.message };
  }

  revalidatePath("/admin/clients");
  revalidatePath("/admin");
  return { ok: true as const };
}

export async function deleteClientAction(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const { error } = await supabase.from("clients").delete().eq("id", id);
  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/clients");
  revalidatePath("/admin/projects");
  revalidatePath("/admin");
}

export async function saveProjectAction(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const deadline = String(formData.get("deadline") ?? "").trim();
  const payload = {
    name: String(formData.get("name") ?? "").trim(),
    client_id: String(formData.get("client_id") ?? "") || null,
    description: String(formData.get("description") ?? "").trim(),
    status: String(formData.get("status") ?? "planning"),
    deadline: deadline || null,
    progress: Number(formData.get("progress") ?? 0) || 0,
    updated_at: new Date().toISOString(),
  };

  if (!payload.name) {
    return { ok: false as const, message: "Project name is required." };
  }

  const result = id
    ? await supabase.from("client_projects").update(payload).eq("id", id)
    : await supabase.from("client_projects").insert(payload);

  if (result.error) {
    return { ok: false as const, message: result.error.message };
  }

  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  revalidatePath("/admin/analytics");
  return { ok: true as const };
}

export async function deleteProjectAction(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const { error } = await supabase.from("client_projects").delete().eq("id", id);
  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin/projects");
  revalidatePath("/admin");
}

export async function saveSettingsAction(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const { error } = await supabase
    .from("company_settings")
    .update({
      company_name: String(formData.get("company_name") ?? "ManuelTech").trim(),
      business_email: String(formData.get("business_email") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      whatsapp: String(formData.get("whatsapp") ?? "").trim(),
      website_url: String(formData.get("website_url") ?? "").trim(),
      website_info: String(formData.get("website_info") ?? "").trim(),
      address: String(formData.get("address") ?? "").trim(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);

  if (error) {
    return { ok: false as const, message: error.message };
  }

  const fullName = String(formData.get("admin_name") ?? "").trim();
  if (fullName) {
    await supabase.from("profiles").update({ full_name: fullName, updated_at: new Date().toISOString() }).eq("id", user.id);
  }

  revalidatePath("/admin/settings");
  revalidatePath("/admin");
  return { ok: true as const };
}

export async function updateSettingsAction(formData: FormData) {
  return saveSettingsAction(formData);
}
