import "server-only";
import { InquiryAutoReplyEmail, InquiryNotificationEmail } from "@/emails/inquiry";
import type { Inquiry } from "@/lib/db/schema";
import { sendMail } from "@/lib/mailer";
import { site } from "@/lib/site";

export type InquiryContext = { packageName: string | null; templateName: string | null };

/** Emails the studio inbox (site.inquiryEmail) about a new inquiry. Returns false if email isn't configured or sending failed. */
export async function sendInquiryNotification(inquiry: Inquiry, context: InquiryContext): Promise<boolean> {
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
  return sendMail({
    to: site.inquiryEmail,
    replyTo: inquiry.email,
    subject: `New inquiry: ${who}${about ? ` (${about})` : ""}`,
    react: (
      <InquiryNotificationEmail
        who={who}
        rows={rows}
        message={inquiry.message}
        url={`${site.url}/admin/inquiries/${inquiry.id}`}
        siteUrl={site.url}
      />
    ),
  });
}

/** Sends the client a short confirmation so they know the request arrived. */
export async function sendInquiryAutoReply(inquiry: Inquiry): Promise<boolean> {
  return sendMail({
    to: inquiry.email,
    replyTo: site.inquiryEmail,
    subject: "Thanks, we've got your request",
    react: (
      <InquiryAutoReplyEmail
        name={inquiry.name}
        businessName={inquiry.businessName}
        siteUrl={site.url}
        dashboardUrl={`${site.url}/dashboard`}
      />
    ),
  });
}
