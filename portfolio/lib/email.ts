import "server-only";
import { Resend } from "resend";
import type { Inquiry } from "@/lib/db/schema";
import { site } from "@/lib/site";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function client(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  return key ? new Resend(key) : null;
}

/** Sender address. Must be on a domain verified in Resend; the default only delivers to your own Resend account. */
function from(): string {
  return process.env.RESEND_FROM_EMAIL || `${site.name} <onboarding@resend.dev>`;
}

/** Emails the studio (ADMIN_EMAIL) about a new inquiry. Returns false if email isn't configured or sending failed. */
export async function sendInquiryNotification(inquiry: Inquiry): Promise<boolean> {
  const resend = client();
  const to = process.env.ADMIN_EMAIL;
  if (!resend || !to) return false;

  const rows: [string, string][] = [
    ["Name", inquiry.name],
    ["Business", inquiry.businessName],
    ["Type of business", inquiry.businessType],
    ["Email", inquiry.email],
    ["Phone", inquiry.phone || "Not given"],
    ["Needs", inquiry.needs.join(", ")],
    ["Budget", inquiry.budgetRange],
    ["Timeline", inquiry.timeline],
  ];
  const text = [
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    inquiry.message,
    "",
    `Open the inbox: ${site.url}/admin/inquiries/${inquiry.id}`,
  ].join("\n");
  const html = `
    <h2 style="font-family:Arial,sans-serif">New inquiry from ${escapeHtml(inquiry.businessName)}</h2>
    <table style="font-family:Arial,sans-serif;border-collapse:collapse">
      ${rows.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#4a5568">${k}</td><td style="padding:4px 0"><strong>${escapeHtml(v)}</strong></td></tr>`).join("")}
    </table>
    <p style="font-family:Arial,sans-serif;white-space:pre-wrap">${escapeHtml(inquiry.message)}</p>
    <p style="font-family:Arial,sans-serif"><a href="${site.url}/admin/inquiries/${inquiry.id}">Open in the inbox</a></p>`;

  const { error } = await resend.emails.send({
    from: from(),
    to,
    replyTo: inquiry.email,
    subject: `New inquiry: ${inquiry.businessName} (${inquiry.needs[0] ?? "general"})`,
    text,
    html,
  });
  if (error) console.error("Inquiry notification failed:", error.message);
  return !error;
}

/** Sends the client a short confirmation so they know the message arrived. */
export async function sendInquiryAutoReply(inquiry: Inquiry): Promise<boolean> {
  const resend = client();
  if (!resend) return false;

  const firstName = inquiry.name.split(" ")[0] || inquiry.name;
  const text = [
    `Hi ${firstName},`,
    "",
    `Thanks for getting in touch about ${inquiry.businessName}. Your message arrived and we'll reply personally, usually within one business day.`,
    "",
    "If anything changes in the meantime, just reply to this email.",
    "",
    site.name,
    site.url,
  ].join("\n");

  const { error } = await resend.emails.send({
    from: from(),
    to: inquiry.email,
    ...(process.env.ADMIN_EMAIL ? { replyTo: process.env.ADMIN_EMAIL } : {}),
    subject: "Thanks, we've got your message",
    text,
    html: text
      .split("\n\n")
      .map((p) => `<p style="font-family:Arial,sans-serif;line-height:1.5">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
      .join(""),
  });
  if (error) console.error("Auto-reply failed:", error.message);
  return !error;
}
