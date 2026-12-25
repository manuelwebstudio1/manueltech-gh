interface OutboundEmail {
  subject: string;
  text: string;
  html: string;
  replyTo: string;
}

const INQUIRY_INBOX = "manueltechgh@gmail.com";

function getSenderAddress() {
  const from = process.env.RESEND_FROM_EMAIL?.trim() || process.env.CONTACT_FROM_EMAIL?.trim();

  if (!from) {
    return "ManuelTech GH <onboarding@resend.dev>";
  }

  if (from.includes("<")) {
    return from;
  }

  return `ManuelTech GH <${from}>`;
}

export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export async function sendInquiryEmail(message: OutboundEmail) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim() || INQUIRY_INBOX;
  const from = getSenderAddress();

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
        to: [to],
        reply_to: message.replyTo,
        subject: message.subject,
        text: message.text,
        html: message.html,
      }),
    });

    if (!response.ok) {
      const providerBody = await response.text().catch(() => "");
      console.error("Resend inquiry delivery failed", {
        status: response.status,
        body: providerBody.slice(0, 500),
      });

      return {
        ok: false as const,
        code: "provider_error" as const,
        error: "The email provider could not accept this inquiry.",
      };
    }

    return { ok: true as const };
  } catch {
    return {
      ok: false as const,
      code: "provider_error" as const,
      error: "The email provider could not accept this inquiry.",
    };
  }
}

export function isSuspiciousTiming(startedAt?: number) {
  if (!startedAt) {
    return false;
  }

  return Date.now() - startedAt < 1500;
}

export function isAllowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }

  const allowed = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
  ].filter((value): value is string => Boolean(value));

  return allowed.some((value) => origin === value || origin.startsWith(value));
}
