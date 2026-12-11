import { expect, type Browser, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

/**
 * Helpers for the account tests. They read emails from the local outbox (MAIL_OUTBOX in .env.local), which
 * the app writes instead of sending when no Resend key is set. Run against a local database only.
 */

const outbox = path.resolve(process.env.MAIL_OUTBOX ?? ".mail-outbox");

type Mail = { to: string; subject: string; html: string };

/** The newest email to `to` with this subject, waiting up to 10 seconds for it to arrive. */
export async function waitForMail(to: string, subject: string): Promise<Mail> {
  for (let i = 0; i < 40; i++) {
    const files = fs.existsSync(outbox) ? fs.readdirSync(outbox).sort().reverse() : [];
    for (const file of files) {
      const mail = JSON.parse(fs.readFileSync(path.join(outbox, file), "utf8")) as Mail;
      if (mail.to === to && mail.subject === subject) return mail;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`No "${subject}" email to ${to} in ${outbox}. Is MAIL_OUTBOX set for the server?`);
}

/** The action link in an account email (confirm, reset, sign-in). */
export function linkIn(mail: Mail): string {
  const href = mail.html.match(/href="(http[^"]+(?:verify-email|reset-password|magic-link|invite)[^"]*)"/)?.[1];
  if (!href) throw new Error(`No action link in "${mail.subject}"`);
  return href.replace(/&amp;/g, "&");
}

/** A fresh address for each test run, so tests never collide with each other or earlier runs. */
export function freshEmail(label: string) {
  return `e2e-${label}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.com`;
}

export const goodPassword = "Harbour-lights-92";

/** Signs up through the form and confirms the email, ending on the dashboard. */
export async function signUp(page: Page, email: string, password = goodPassword) {
  await page.goto("/signup");
  await page.locator("#signup-name").fill("Casey Client");
  await page.locator("#signup-email").fill(email);
  await page.locator("#signup-password").fill(password);
  await page.locator("main button[type=submit]").click();
  await expect(page.getByRole("heading", { name: "Check your inbox" })).toBeVisible();
  const mail = await waitForMail(email, "Confirm your email");
  await page.goto(linkIn(mail));
  await page.waitForURL((url) => url.pathname === "/dashboard");
}

/** Signs in with email and password, ending on the dashboard. */
export async function signIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.locator("#login-email").fill(email);
  await page.locator("#login-password").fill(password);
  await page.locator("main button[type=submit]").click();
  await page.waitForURL((url) => url.pathname.startsWith("/dashboard"));
}

/** A page in a context of its own, so its session doesn't leak into other pages. */
export async function freshPage(browser: Browser) {
  return (await browser.newContext()).newPage();
}

/** The client seeded with a sample project before the server starts (tests/setup/seed.mjs). */
export const projectOwner = { email: "e2e-owner@example.com", password: "E2e-owner-harbour-26" };
