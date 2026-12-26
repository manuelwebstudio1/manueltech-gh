import { NextResponse } from "next/server";
import { saveEnquiry } from "@/lib/admin/save-enquiry";
import { isAllowedOrigin, isSuspiciousTiming, notifyEnquiryEmails } from "@/lib/email/send";
import { contactEmailContent, customerAcknowledgementContent } from "@/lib/email/templates";
import { enforceRateLimit, getClientIdentifier } from "@/lib/rate-limit";
import { clampText, normalizeMultiline } from "@/lib/utils";
import { contactSchema } from "@/lib/validation/contact";

export async function POST(request: Request) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ message: "This request origin is not allowed." }, { status: 403 });
  }

  const limit = enforceRateLimit(`contact:${getClientIdentifier(request)}`);
  if (!limit.ok) {
    return NextResponse.json(
      { message: "Too many inquiries were submitted. Please wait and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "The request body was not valid JSON." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Please check the highlighted fields and try again." },
      { status: 422 },
    );
  }

  const input = parsed.data;
  if (input.honeypot || isSuspiciousTiming(input.startedAt)) {
    return NextResponse.json({ message: "Inquiry received." }, { status: 200 });
  }

  const normalized = {
    ...input,
    name: clampText(normalizeMultiline(input.name), 120),
    message: clampText(normalizeMultiline(input.message), 4000),
  };

  const saved = await saveEnquiry({
    full_name: normalized.name,
    email: normalized.email,
    phone: normalized.phone || "",
    business_name: normalized.businessName || "",
    service_required: normalized.reason,
    project_description: normalized.message,
    source: "contact",
  });

  if (!saved.ok) {
    return NextResponse.json(
      { message: "The inquiry could not be saved. Please try again later." },
      { status: 503 },
    );
  }

  if (!saved.duplicate) {
    const adminEmail = contactEmailContent(normalized);
    const customerEmail = customerAcknowledgementContent(normalized.name);

    await notifyEnquiryEmails({
      admin: adminEmail,
      customer: { ...customerEmail, email: normalized.email },
    });
  }

  return NextResponse.json({ message: "Inquiry received." });
}
