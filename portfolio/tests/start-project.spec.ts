import { expect, test } from "@playwright/test";
import { freshEmail, goodPassword, linkIn, signIn, waitForMail } from "./helpers/auth";

/**
 * "Start a project" needs an account: signed out it's a sign-up form, and the project form opens in the
 * dashboard once the email is confirmed, with a picked template still attached.
 */
test("a new visitor creates an account, then sends their project from the dashboard", async ({ page }) => {
  const email = freshEmail("start");
  await page.goto("/contact?template=plumbing");
  await expect(page.getByRole("heading", { level: 1, name: "Start a project" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Create your account" })).toBeVisible();

  await page.locator("#signup-name").fill("Robin Starter");
  await page.locator("#signup-email").fill(email);
  await page.locator("#signup-password").fill(goodPassword);
  await page.locator("main button[type=submit]").click();
  await expect(page.getByRole("heading", { name: "Check your inbox" })).toBeVisible();

  await page.goto(linkIn(await waitForMail(email, "Confirm your email")));
  await page.waitForURL((url) => url.pathname === "/dashboard/start");
  expect(new URL(page.url()).searchParams.get("template")).toBe("plumbing");
  await expect(page.getByRole("heading", { level: 1, name: "Start a project" })).toBeVisible();
  await expect(page.getByText("Template:")).toBeVisible();

  // The email is the account's; the name comes from it too.
  const emailField = page.getByLabel(/^Email/);
  await expect(emailField).toHaveValue(email);
  await expect(emailField).toHaveAttribute("readonly", "");
  await expect(page.getByLabel("Your name")).toHaveValue("Robin Starter");

  await page
    .getByLabel("Tell us about your business")
    .fill("We fix leaks across town and want customers to book online.");
  await page.waitForTimeout(3100); // the form ignores anything sent faster than a person could type
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByRole("heading", { name: "Request sent" })).toBeVisible();

  await page.getByRole("link", { name: "Back to your dashboard" }).click();
  await page.waitForURL((url) => url.pathname === "/dashboard");
  // The nearest box around the "Your requests" heading that holds a list: that panel, and nothing wider.
  const requests = page.getByRole("heading", { name: "Your requests" }).locator("xpath=ancestor::*[.//li][1]");
  await expect(requests.locator("li")).toHaveCount(1);
  await expect(requests.locator("li").first()).toBeVisible();
});

test("signed in, Start a project goes straight to the form", async ({ page }) => {
  await signIn(page, "e2e-owner@example.com", "E2e-owner-harbour-26");
  await page.goto("/contact?package=1");
  await page.waitForURL((url) => url.pathname === "/dashboard/start");
  expect(new URL(page.url()).searchParams.get("package")).toBe("1");

  await page.goto("/");
  const start = page.getByRole("link", { name: "Start a project" }).first();
  if (await start.isVisible()) {
    await start.click();
  } else {
    // Phones: the header's button lives in the menu.
    await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("dialog").getByRole("link", { name: "Start a project" }).click();
  }
  await page.waitForURL((url) => url.pathname === "/dashboard/start");
});
