import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ReactElement } from "react";
import { render } from "@react-email/render";
import { Resend } from "resend";
import { site } from "@/lib/site";

export type Mail = {
  to: string;
  subject: string;
  /** A template from emails/. Rendered to HTML and plain text. */
  react: ReactElement;
  replyTo?: string;
};

/** Sender address. Must be on a domain verified in Resend; the default only delivers to your own Resend account. */
export function mailFrom(): string {
  return process.env.RESEND_FROM_EMAIL || `${site.name} <onboarding@resend.dev>`;
}

/**
 * Local development and tests only: with MAIL_OUTBOX set (and no Resend key), emails are written as JSON files
 * to that folder instead of being sent, so sign-up and reset links can be opened by hand or by Playwright.
 * Ignored on Vercel.
 */
function outboxDir(): string | null {
  const dir = process.env.MAIL_OUTBOX;
  if (!dir || process.env.VERCEL) return null;
  // Local testing only, never on Vercel: keep the bundler from tracing the whole project because of it.
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), dir);
}

export function mailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY || outboxDir());
}

/**
 * Sends one email. Returns false when email isn't configured or sending failed; never throws, and never
 * logs the message body (it can hold sign-in links).
 */
export async function sendMail(mail: Mail): Promise<boolean> {
  const [html, text] = await Promise.all([render(mail.react), render(mail.react, { plainText: true })]);
  const key = process.env.RESEND_API_KEY;

  if (key) {
    const { error } = await new Resend(key).emails.send({
      from: mailFrom(),
      to: mail.to,
      replyTo: mail.replyTo,
      subject: mail.subject,
      html,
      text,
    });
    if (error) console.error(`Email "${mail.subject}" failed: ${error.message}`);
    return !error;
  }

  const dir = outboxDir();
  if (dir) {
    await mkdir(dir, { recursive: true });
    const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.json`;
    await writeFile(
      path.join(dir, name),
      JSON.stringify({ to: mail.to, subject: mail.subject, sentAt: new Date().toISOString(), text, html }, null, 2),
    );
    return true;
  }

  if (process.env.NODE_ENV !== "production") {
    console.warn(`Email "${mail.subject}" wasn't sent: set RESEND_API_KEY, or MAIL_OUTBOX for local testing.`);
  }
  return false;
}
