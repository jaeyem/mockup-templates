import { Text } from "@react-email/components";
import { EmailAction, EmailLayout, text } from "./layout";

type Base = { name: string; url: string; siteUrl: string };

const first = (name: string) => name.trim().split(/\s+/)[0] || "there";

export function VerifyEmail({ name, url, siteUrl }: Base) {
  return (
    <EmailLayout
      preview="Confirm your email to open your StudioVertix dashboard."
      heading="Confirm your email"
      footnote="You're getting this because someone signed up for a StudioVertix account with this address. If it wasn't you, ignore it: nothing happens until the link is used."
      siteUrl={siteUrl}
    >
      <Text style={text}>Hi {first(name)}, one click and your dashboard is ready.</Text>
      <EmailAction href={url} label="Confirm email" expires="The link works for 24 hours." />
    </EmailLayout>
  );
}

export function ResetPasswordEmail({ name, url, siteUrl }: Base) {
  return (
    <EmailLayout
      preview="Choose a new password for your StudioVertix account."
      heading="Choose a new password"
      footnote="You're getting this because a password reset was asked for on this address. If it wasn't you, ignore it: your password stays the same."
      siteUrl={siteUrl}
    >
      <Text style={text}>Hi {first(name)}, use the button to set a new password. You&apos;ll be signed in straight after.</Text>
      <EmailAction href={url} label="Set a new password" expires="The link works for 1 hour, once." />
    </EmailLayout>
  );
}

export function MagicLinkEmail({ url, siteUrl }: Omit<Base, "name">) {
  return (
    <EmailLayout
      preview="Your sign-in link for StudioVertix."
      heading="Your sign-in link"
      footnote="You're getting this because a sign-in link was asked for on this address. If it wasn't you, ignore it: no one can use it without this inbox."
      siteUrl={siteUrl}
    >
      <Text style={text}>Use the button to sign in. No password needed.</Text>
      <EmailAction href={url} label="Sign in" expires="The link works for 10 minutes, once." />
    </EmailLayout>
  );
}

export function InviteEmail({ name, url, siteUrl, projectTitle }: Base & { projectTitle: string }) {
  return (
    <EmailLayout
      preview={`Your project dashboard for ${projectTitle} is ready.`}
      heading="Your project dashboard is ready"
      footnote="You're getting this because we started a project with you. If that's a mistake, reply and let us know."
      siteUrl={siteUrl}
    >
      <Text style={text}>
        Hi {first(name)}, we&apos;ve set up a dashboard for <strong>{projectTitle}</strong>. You&apos;ll see the timeline,
        a preview of the site as we build it, files, messages and invoices, all in one place.
      </Text>
      <Text style={text}>Set a password to open it.</Text>
      <EmailAction href={url} label="Set your password" expires="The link works for 7 days." />
    </EmailLayout>
  );
}

export function ExistingAccountEmail({ name, url, siteUrl }: Base) {
  return (
    <EmailLayout
      preview="Someone tried to sign up with your email."
      heading="You already have an account"
      footnote="You're getting this because someone tried to create a StudioVertix account with this address. If it wasn't you, you don't need to do anything."
      siteUrl={siteUrl}
    >
      <Text style={text}>
        Hi {first(name)}, someone just tried to sign up with this email, but it already has an account. If that was you,
        sign in instead, or reset your password if you&apos;ve forgotten it.
      </Text>
      <EmailAction href={url} label="Sign in" />
    </EmailLayout>
  );
}
