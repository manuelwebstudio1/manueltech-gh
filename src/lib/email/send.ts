import "server-only";

interface OutboundEmail {
  subject: string;
  text: string;
  html: string;
  to?: string | string[];
  replyTo?: string;
}

const INQUIRY_INBOX = "manueltechgh@gmail.com";

function getSenderAddress() {
  const from = process.env.RESEND_FROM_EMAIL?.trim() || process.env.CONTACT_FROM_EMAIL?.trim();

  if (!from) {
    return "ManuelTech <onboarding@resend.dev>";
  }

  if (from.includes("<")) {
    return from;
  }

  return `ManuelTech <${from}>`;
}

export function getEnquiryInbox() {
  return process.env.CONTACT_TO_EMAIL?.trim() || INQUIRY_INBOX;
}

export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export async function sendEmail(message: OutboundEmail) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = getSenderAddress();
  const to = message.to ?? getEnquiryInbox();

  if (!apiKey) {
    return {
      ok: false as const,
      code: "not_configured" as const,
      error: "Inquiry delivery is not configured. Set RESEND_API_KEY.",
    };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(to) ? to : [to],
        reply_to: message.replyTo,
        subject: message.subject,
        text: message.text,
        html: message.html,
      }),
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      const providerBody = await response.text().catch(() => "");
      console.error("Resend delivery failed", {
        status: response.status,
        body: providerBody.slice(0, 500),
      });

      return {
        ok: false as const,
        code: "provider_error" as const,
        error: "The email provider could not accept this message.",
      };
    }

    return { ok: true as const };
  } catch {
    return {
      ok: false as const,
      code: "provider_error" as const,
      error: "The email provider could not accept this message.",
    };
  }
}

export async function sendInquiryEmail(message: Omit<OutboundEmail, "to"> & { replyTo: string }) {
  return sendEmail({
    ...message,
    to: getEnquiryInbox(),
  });
}

export async function notifyEnquiryEmails(input: {
  admin: { subject: string; text: string; html: string };
  customer: { subject: string; text: string; html: string; email: string };
}) {
  if (!isEmailConfigured()) {
    console.error("Resend is not configured. Set RESEND_API_KEY to send enquiry emails.");
    return { admin: false, customer: false };
  }

  const [adminResult, customerResult] = await Promise.allSettled([
    sendEmail({
      ...input.admin,
      to: getEnquiryInbox(),
      replyTo: input.customer.email,
    }),
    sendEmail({
      ...input.customer,
      to: input.customer.email,
      replyTo: getEnquiryInbox(),
    }),
  ]);

  const adminOk = adminResult.status === "fulfilled" && adminResult.value.ok;
  const customerOk = customerResult.status === "fulfilled" && customerResult.value.ok;

  if (!adminOk) {
    console.error("ManuelTech enquiry notification was not delivered.");
  }

  if (!customerOk) {
    console.error("Customer acknowledgement email was not delivered.");
  }

  return { admin: adminOk, customer: customerOk };
}

export function isSuspiciousTiming(startedAt?: number) {
  if (!startedAt) {
    return false;
  }

  const elapsed = Date.now() - startedAt;
  return elapsed >= 0 && elapsed < 400;
}

export function isAllowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }

  const allowed = [
    process.env.NEXT_PUBLIC_SITE_URL,
    "https://manueltechgh.com",
    "https://www.manueltechgh.com",
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
  ].filter((value): value is string => Boolean(value));

  return allowed.some((value) => origin === value || origin.startsWith(value));
}
