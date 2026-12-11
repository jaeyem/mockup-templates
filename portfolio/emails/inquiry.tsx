import { Text } from "@react-email/components";
import { EmailAction, EmailLayout, small, text } from "./layout";

export function InquiryNotificationEmail({
  who,
  rows,
  message,
  url,
  siteUrl,
}: {
  who: string;
  rows: [string, string][];
  message: string;
  url: string;
  siteUrl: string;
}) {
  return (
    <EmailLayout
      preview={message.slice(0, 120)}
      heading={`New inquiry from ${who}`}
      footnote="Sent from a client dashboard on your website."
      siteUrl={siteUrl}
    >
      {rows.map(([k, v]) => (
        <Text key={k} style={{ ...text, margin: "0 0 6px" }}>
          <span style={small}>{k}: </span>
          {v}
        </Text>
      ))}
      <Text style={{ ...text, whiteSpace: "pre-wrap", marginTop: "18px" }}>{message}</Text>
      <EmailAction href={url} label="Open in the inbox" />
    </EmailLayout>
  );
}

export function InquiryAutoReplyEmail({
  name,
  businessName,
  siteUrl,
  dashboardUrl,
}: {
  name: string;
  businessName: string | null;
  siteUrl: string;
  dashboardUrl: string;
}) {
  const first = name.trim().split(/\s+/)[0] || name;
  return (
    <EmailLayout
      preview="Your request arrived. We'll reply within one working day."
      heading="Thanks, we've got your request"
      footnote="You're getting this because you sent a project request from your StudioVertix account."
      siteUrl={siteUrl}
    >
      <Text style={text}>
        Hi {first}, thanks for getting in touch{businessName ? ` about ${businessName}` : ""}. Your request arrived and
        we&apos;ll reply personally within one working day.
      </Text>
      <Text style={text}>If anything changes in the meantime, reply to this email.</Text>
      <Text style={text}>You can see where it stands under Your requests in your dashboard.</Text>
      <EmailAction href={dashboardUrl} label="Open your dashboard" />
    </EmailLayout>
  );
}
