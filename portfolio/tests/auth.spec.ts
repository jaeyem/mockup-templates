import { expect, test } from "@playwright/test";
import { freshEmail, freshPage, goodPassword, linkIn, signIn, signUp, waitForMail } from "./helpers/auth";

/**
 * Accounts end to end: sign up and confirm, sign in (and the refusals), sign out, reset a forgotten
 * password, and sign in by emailed link. Emails come from the local outbox (MAIL_OUTBOX).
 */

test("sign up, confirm the email and land on the dashboard", async ({ page }) => {
  const email = freshEmail("signup");
  await page.goto("/signup");
  await page.locator("#signup-name").fill("Casey Client");
  await page.locator("#signup-email").fill(email);
  await page.locator("#signup-password").fill("weak");
  await page.locator("main button[type=submit]").click();
  await expect(page.locator("#signup-password-error")).toBeVisible();

  await page.locator("#signup-password").fill(goodPassword);
  await page.locator("main button[type=submit]").click();
  await expect(page.getByRole("heading", { name: "Check your inbox" })).toBeVisible();

  // Not confirmed yet: password sign-in is refused with a reason.
  const other = await freshPage(page.context().browser()!);
  await other.goto("/login");
  await other.locator("#login-email").fill(email);
  await other.locator("#login-password").fill(goodPassword);
  await other.locator("main button[type=submit]").click();
  await expect(other.getByText("Confirm your email first")).toBeVisible();

  await page.goto(linkIn(await waitForMail(email, "Confirm your email")));
  await page.waitForURL((url) => url.pathname === "/dashboard");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("a wrong password is refused, the right one signs in, and signing out ends the session", async ({
  page,
  browser,
}) => {
  const email = freshEmail("signin");
  await signUp(page, email);

  const p = await freshPage(browser);
  await p.goto("/login");
  await p.locator("#login-email").fill(email);
  await p.locator("#login-password").fill("not-the-password-1");
  await p.locator("main button[type=submit]").click();
  await expect(p.locator("main [role=alert]")).toBeVisible();
  await expect(p).toHaveURL(/\/login/);

  await p.locator("#login-password").fill(goodPassword);
  await p.locator("main button[type=submit]").click();
  await p.waitForURL((url) => url.pathname === "/dashboard");

  // An outside "next" address is ignored: it never leaves the site.
  const q = await freshPage(browser);
  await q.goto("/login?next=//evil.example.com/x");
  await q.locator("#login-email").fill(email);
  await q.locator("#login-password").fill(goodPassword);
  await q.locator("main button[type=submit]").click();
  await q.waitForURL((url) => url.pathname === "/dashboard");
  expect(new URL(q.url()).host).toBe(new URL(test.info().project.use.baseURL ?? q.url()).host);

  await p.getByRole("button", { name: /account menu|open account/i }).click();
  await p.getByRole("menuitem", { name: "Sign out" }).click();
  await p.waitForURL((url) => url.pathname === "/");
  await p.goto("/dashboard");
  await expect(p).toHaveURL(/\/login/);
});

test("a forgotten password can be reset from the emailed link, once", async ({ page, browser }) => {
  const email = freshEmail("reset");
  await signUp(page, email);

  const p = await freshPage(browser);
  await p.goto("/forgot-password");
  await p.locator("#forgot-email").fill(email);
  await p.locator("main button[type=submit]").click();
  await expect(p.getByRole("heading", { name: "Check your inbox" })).toBeVisible();

  const link = linkIn(await waitForMail(email, "Choose a new password"));
  await p.goto(link);
  await p.waitForURL(/reset-password\?token=/);
  await p.locator("#reset-password").fill("Brand-new-harbour-77");
  await p.locator("main button[type=submit]").click();
  await p.waitForURL((url) => url.pathname.startsWith("/dashboard"));

  // The old password no longer works; the new one does.
  const q = await freshPage(browser);
  await q.goto("/login");
  await q.locator("#login-email").fill(email);
  await q.locator("#login-password").fill(goodPassword);
  await q.locator("main button[type=submit]").click();
  await expect(q.locator("main [role=alert]")).toBeVisible();
  await signIn(q, email, "Brand-new-harbour-77");

  // The link was used up.
  const r = await freshPage(browser);
  await r.goto(link);
  await expect(r.getByRole("heading", { level: 1 })).not.toHaveText(/choose a new password/i);
});

test("an emailed sign-in link signs in", async ({ page, browser }) => {
  const email = freshEmail("magic");
  await signUp(page, email);

  const p = await freshPage(browser);
  await p.goto("/login");
  await p.getByRole("button", { name: "Email me a sign-in link instead" }).click();
  await p.locator("#login-email").fill(email);
  await p.locator("main button[type=submit]").click();
  await expect(p.getByRole("heading", { name: "Check your inbox" })).toBeVisible();
  await p.goto(linkIn(await waitForMail(email, "Your sign-in link")));
  await p.waitForURL((url) => url.pathname === "/dashboard");

  // Signed in, the sign-in page sends you on to the dashboard.
  await p.goto("/login");
  await p.waitForURL((url) => url.pathname === "/dashboard");
});
