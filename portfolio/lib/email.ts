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

export type InquiryContext = { packageName: string | null; templateName: string | null };

/** Emails the studio (ADMIN_EMAIL) about a new inquiry. Returns false if email isn't configured or sending failed. */
export async function sendInquiryNotification(inquiry: Inquiry, context: InquiryContext): Promise<boolean> {
  const resend = client();
  const to = process.env.ADMIN_EMAIL;
  if (!resend || !to) return false;

  // Only the answers the person actually gave.
  const rows = (
    [
      ["Name", inquiry.name],
      ["Email", inquiry.email],
      ["Business", inquiry.businessName],
      ["Type of business", inquiry.businessType],
      ["Phone", inquiry.phone],
      ["Package", context.packageName],
      ["Template", context.templateName],
      ["Budget", inquiry.budgetRange],
      ["Timeline", inquiry.timeline],
    ] as [string, string | null][]
  ).filter((row): row is [string, string] => Boolean(row[1]));

  const who = inquiry.businessName || inquiry.name;
  const about = context.templateName ?? context.packageName;
  const link = `${site.url}/admin/inquiries/${inquiry.id}`;
  const text = [...rows.map(([k, v]) => `${k}: ${v}`), "", inquiry.message, "", `Open the inbox: ${link}`].join("\n");
  const html = `
    <h2 style="font-family:Arial,sans-serif">New inquiry from ${escapeHtml(who)}</h2>
    <table style="font-family:Arial,sans-serif;border-collapse:collapse">
      ${rows.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#4a5568">${k}</td><td style="padding:4px 0"><strong>${escapeHtml(v)}</strong></td></tr>`).join("")}
    </table>
    <p style="font-family:Arial,sans-serif;white-space:pre-wrap">${escapeHtml(inquiry.message)}</p>
    <p style="font-family:Arial,sans-serif"><a href="${link}">Open in the inbox</a></p>`;

  const { error } = await resend.emails.send({
    from: from(),
    to,
    replyTo: inquiry.email,
    subject: `New inquiry: ${who}${about ? ` (${about})` : ""}`,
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
  const subject = inquiry.businessName ? `about ${inquiry.businessName}` : "";
  const text = [
    `Hi ${firstName},`,
    "",
    `Thanks for getting in touch${subject ? ` ${subject}` : ""}. Your message arrived and we'll reply personally within one working day.`,
    "",
    "If anything changes in the meantime, reply to this email.",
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
