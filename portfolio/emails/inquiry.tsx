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
      footnote="Sent by the contact form on your website."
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
  signupUrl,
}: {
  name: string;
  businessName: string | null;
  siteUrl: string;
  signupUrl: string;
}) {
  const first = name.trim().split(/\s+/)[0] || name;
  return (
    <EmailLayout
      preview="Your message arrived. We'll reply within one working day."
      heading="Thanks, we've got your message"
      footnote="You're getting this because you sent a message through the StudioVertix contact form."
      siteUrl={siteUrl}
    >
      <Text style={text}>
        Hi {first}, thanks for getting in touch{businessName ? ` about ${businessName}` : ""}. Your message arrived and
        we&apos;ll reply personally within one working day.
      </Text>
      <Text style={text}>If anything changes in the meantime, reply to this email.</Text>
      <Text style={text}>Want to follow your request? Create an account with this email and it&apos;ll be there.</Text>
      <EmailAction href={signupUrl} label="Create an account" />
    </EmailLayout>
  );
}
