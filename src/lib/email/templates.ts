import { contactConfig } from "@/config/contact";
import { siteConfig } from "@/config/site";
import type { ContactInput } from "@/lib/validation/contact";
import type { ProjectInquiryInput } from "@/lib/validation/project";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function displayValue(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : "Not provided";
}

function row(label: string, value?: string | null) {
  return `<tr>
    <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;color:#64748B;width:38%;vertical-align:top;font-size:13px;">${escapeHtml(label)}</td>
    <td style="padding:10px 0;border-bottom:1px solid #E2E8F0;color:#0B1220;white-space:pre-wrap;font-size:14px;font-weight:600;">${escapeHtml(displayValue(value))}</td>
  </tr>`;
}

function contactFooter() {
  const website = siteConfig.url || "https://manueltechgh.com";
  const email = contactConfig.email || "manueltechgh@gmail.com";
  const phone = contactConfig.phone || "0502889487";

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;border-top:1px solid #E2E8F0;">
    <tr>
      <td style="padding-top:18px;color:#64748B;font-size:13px;line-height:1.7;">
        <strong style="color:#0B1220;">ManuelTech</strong><br />
        Web development and digital solutions<br />
        <a href="${escapeHtml(website)}" style="color:#2563EB;text-decoration:none;">${escapeHtml(website.replace(/^https?:\/\//, ""))}</a><br />
        <a href="mailto:${escapeHtml(email)}" style="color:#2563EB;text-decoration:none;">${escapeHtml(email)}</a>
        ${phone ? `<br />${escapeHtml(phone)}` : ""}
      </td>
    </tr>
  </table>`;
}

function brandedHtml(title: string, inner: string, preheader = "") {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background:#F8FAFC;font-family:Inter,Arial,Helvetica,sans-serif;">
    ${preheader ? `<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preheader)}</div>` : ""}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F8FAFC;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="640" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;background:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #E2E8F0;">
            <tr>
              <td style="height:6px;background:#2563EB;font-size:0;line-height:0;">&nbsp;</td>
            </tr>
            <tr>
              <td style="background:#0B1220;padding:28px 32px;">
                <p style="margin:0;color:#93C5FD;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;font-weight:700;">ManuelTech</p>
                <h1 style="margin:8px 0 0;color:#FFFFFF;font-size:22px;line-height:1.35;font-weight:800;">${escapeHtml(title)}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px;color:#0B1220;font-size:15px;line-height:1.65;">
                ${inner}
                ${contactFooter()}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function contactEmailContent(input: ContactInput) {
  const subject = `New enquiry from ${input.name} | ManuelTech`;
  const text = [
    "A new contact form enquiry was submitted.",
    "",
    `Name: ${input.name}`,
    `Email: ${input.email}`,
    `Phone: ${displayValue(input.phone)}`,
    `Business: ${displayValue(input.businessName)}`,
    `Service required: ${input.reason}`,
    `Budget: Not provided`,
    "",
    "Project description:",
    input.message,
  ].join("\n");

  const html = brandedHtml(
    "New website enquiry",
    `<p style="margin:0 0 18px;">A visitor submitted the contact form on manueltechgh.com.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${row("Full name", input.name)}
      ${row("Email", input.email)}
      ${row("Phone", input.phone)}
      ${row("Business name", input.businessName)}
      ${row("Service required", input.reason)}
      ${row("Budget", "Not provided")}
      ${row("Project description", input.message)}
    </table>`,
    `New enquiry from ${input.name}`,
  );

  return { subject, text, html };
}

export function projectEmailContent(input: ProjectInquiryInput) {
  const subject = `New project enquiry from ${input.businessName} | ManuelTech`;
  const text = [
    "A new project brief was submitted.",
    "",
    `Name: ${input.name}`,
    `Email: ${input.email}`,
    `Phone: ${input.phone}`,
    `Business: ${input.businessName}`,
    `Service required: ${input.projectType}`,
    `Budget: ${input.budget}`,
    "",
    "Project description:",
    input.desiredSolution,
  ].join("\n");

  const html = brandedHtml(
    "New project enquiry",
    `<p style="margin:0 0 18px;">A visitor submitted the project form on manueltechgh.com.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${row("Full name", input.name)}
      ${row("Email", input.email)}
      ${row("Phone", input.phone)}
      ${row("Business name", input.businessName)}
      ${row("Service required", input.projectType)}
      ${row("Budget", input.budget)}
      ${row("Timeline", input.timeline)}
      ${row("Industry", input.industry)}
      ${row("Project description", input.desiredSolution)}
      ${row("Business description", input.businessDescription)}
    </table>`,
    `New project enquiry from ${input.businessName}`,
  );

  return { subject, text, html };
}

export function customerAcknowledgementContent(name: string) {
  const subject = `We received your enquiry | ManuelTech`;
  const text = [
    `Hello ${name},`,
    "",
    "Thank you for contacting ManuelTech.",
    "This email confirms that we have received your enquiry.",
    "Our team will review your requirements and get back to you using the contact details you provided.",
    "",
    "Kind regards,",
    "The ManuelTech team",
    siteConfig.url || "https://manueltechgh.com",
    contactConfig.email || "manueltechgh@gmail.com",
    contactConfig.phone || "",
  ].join("\n");

  const html = brandedHtml(
    "Thank you for contacting ManuelTech",
    `<p style="margin:0 0 14px;">Hello ${escapeHtml(name)},</p>
    <p style="margin:0 0 14px;">Thank you for contacting ManuelTech. This email confirms that your enquiry has been received.</p>
    <p style="margin:0 0 14px;">Our team will review your requirements and get back to you shortly using the contact details you provided.</p>
    <p style="margin:0;">If you need to add anything in the meantime, reply to this email or write to us at ${escapeHtml(contactConfig.email || "manueltechgh@gmail.com")}.</p>`,
    "We have received your enquiry and will review it shortly.",
  );

  return { subject, text, html };
}

export function projectDescriptionFromBrief(input: ProjectInquiryInput) {
  return [
    `Industry: ${input.industry}`,
    `Stage: ${input.businessStage}`,
    `Audience: ${input.audience}`,
    `Objective: ${input.primaryObjective}`,
    `Project type: ${input.projectType}`,
    `Goals: ${input.goals.join(", ")}`,
    `Timeline: ${input.timeline}`,
    input.website ? `Website: ${input.website}` : "",
    "",
    "Business description:",
    input.businessDescription,
    "",
    "Desired solution:",
    input.desiredSolution,
    input.importantFeatures ? `\nImportant features:\n${input.importantFeatures}` : "",
    input.additionalContext ? `\nAdditional context:\n${input.additionalContext}` : "",
  ]
    .filter((line) => line !== "")
    .join("\n");
}
