import { expect, test } from "@playwright/test";
import { freshEmail, freshPage, projectOwner, signIn, signUp } from "./helpers/auth";

/**
 * Who can open what: the dashboard needs an account, a client sees only their own projects, and the
 * admin is closed to clients. The project owner is seeded before the server starts (tests/setup/seed.mjs).
 */

test("signed out, the dashboard and the admin ask you to sign in", async ({ page }) => {
  await page.goto("/dashboard/projects");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard%2Fprojects/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login/);
});

test("a client opening the admin is sent to their dashboard", async ({ page }) => {
  await signUp(page, freshEmail("noadmin"));
  for (const path of ["/admin", "/admin/clients", "/admin/inquiries"]) {
    await page.goto(path);
    await page.waitForURL((url) => url.pathname === "/dashboard");
  }
});

test("a client can't open another client's project", async ({ page, browser }) => {
  // The owner's own project opens for them.
  await signIn(page, projectOwner.email, projectOwner.password);
  await page.goto("/dashboard/projects");
  const link = page.locator('main a[href^="/dashboard/projects/"]').first();
  await expect(link).toBeVisible();
  const href = (await link.getAttribute("href"))!;
  await page.goto(href);
  const title = (await page.getByRole("heading", { level: 1 }).textContent())!.trim();
  expect(title.length).toBeGreaterThan(0);

  // Someone else gets the same answer as for a project that doesn't exist, and none of its content.
  const other = await freshPage(browser);
  await signUp(other, freshEmail("intruder"));
  for (const path of [href, `/dashboard/messages/${href.split("/").pop()}`]) {
    const response = await other.goto(path);
    expect([200, 403, 404]).toContain(response!.status());
    await expect(other.getByRole("heading", { name: "Nothing's open at this address." })).toBeVisible();
    await expect(other.getByText(title, { exact: true })).toHaveCount(0);
    await expect(other.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
  }
});
