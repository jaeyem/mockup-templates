import { Text } from "@react-email/components";
import { EmailAction, EmailLayout, text } from "./layout";

/** Matches an in-app notification: new message, milestone, file, invoice or finished revision. */
export function NotificationEmail({
  name,
  title,
  body,
  url,
  actionLabel,
  siteUrl,
  settingsUrl,
}: {
  name: string;
  title: string;
  body: string;
  url: string;
  actionLabel: string;
  siteUrl: string;
  settingsUrl: string;
}) {
  const first = name.trim().split(/\s+/)[0] || "there";
  return (
    <EmailLayout
      preview={body || title}
      heading={title}
      footnote={`You're getting this because email notifications are on for your StudioVertix dashboard. Change them in Settings: ${settingsUrl}`}
      siteUrl={siteUrl}
    >
      <Text style={text}>Hi {first},</Text>
      {body
        .split(/\n{2,}/)
        .filter(Boolean)
        .map((p, i) => (
          <Text key={i} style={{ ...text, whiteSpace: "pre-wrap" }}>
            {p}
          </Text>
        ))}
      <EmailAction href={url} label={actionLabel} />
    </EmailLayout>
  );
}
