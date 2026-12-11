import "server-only";
import { eq } from "drizzle-orm";
import { NotificationEmail } from "@/emails/notification";
import { getDb } from "@/lib/db/client";
import { notificationPreferences, notifications, user, type NotificationType } from "@/lib/db/schema";
import { sendMail } from "@/lib/mailer";
import { site } from "@/lib/site";

export type NewNotification = {
  type: NotificationType;
  title: string;
  body?: string;
  /** A dashboard path, like /dashboard/projects/3. */
  href: string;
  /** The email's button. */
  actionLabel: string;
};

/**
 * Tells a client something happened: a row for the bell in the dashboard, and an email unless they've switched
 * that type off in Settings. Call it inside after() so it never slows the action down.
 */
export async function notifyClient(clientId: string, n: NewNotification): Promise<void> {
  const db = await getDb();
  await db
    .insert(notifications)
    .values({ userId: clientId, type: n.type, title: n.title, body: n.body ?? "", href: n.href });

  const [prefs] = await db.select().from(notificationPreferences).where(eq(notificationPreferences.userId, clientId));
  if (prefs && !prefs[n.type]) return;
  const [recipient] = await db.select({ name: user.name, email: user.email }).from(user).where(eq(user.id, clientId));
  if (!recipient) return;

  await sendMail({
    to: recipient.email,
    subject: n.title,
    react: (
      <NotificationEmail
        name={recipient.name}
        title={n.title}
        body={n.body ?? ""}
        url={`${site.url}${n.href}`}
        actionLabel={n.actionLabel}
        siteUrl={site.url}
        settingsUrl={`${site.url}/dashboard/settings#notifications`}
      />
    ),
  });
}

/** Emails our own inbox, for client messages and requests. */
export async function notifyTeam(n: { subject: string; title: string; body: string; href: string }): Promise<void> {
  await sendMail({
    to: site.inquiryEmail,
    subject: n.subject,
    react: (
      <NotificationEmail
        name="team"
        title={n.title}
        body={n.body}
        url={`${site.url}${n.href}`}
        actionLabel="Open in admin"
        siteUrl={site.url}
        settingsUrl={`${site.url}/admin`}
      />
    ),
  });
}
