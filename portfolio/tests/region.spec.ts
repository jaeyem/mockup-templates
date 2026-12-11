import { expect, test, type Page } from "@playwright/test";

/**
 * The region (US or Australia) is guessed from the device's time zone, can be changed with the switch,
 * and sets both the currency of every price and the footer clock.
 */

const pricing = (page: Page) => page.locator("#pricing-heading").locator("xpath=ancestor::section");

test.describe("Australian time zone", () => {
  test.use({ timezoneId: "Australia/Melbourne" });

  test("shows A$ prices and Melbourne time", async ({ page }) => {
    await page.goto("/pricing");
    await expect(
      pricing(page)
        .getByText(/^A\$\d/)
        .first(),
    ).toBeVisible();
    await expect(
      pricing(page)
        .getByText(/^Converted from US\$\d/)
        .first(),
    ).toBeVisible();
    await expect(page.getByRole("contentinfo").getByText(/^Melbourne time:/)).toBeVisible();
    await expect(page.getByRole("button", { name: /^AU/ }).first()).toHaveAttribute("aria-pressed", "true");
  });
});

test.describe("US time zone", () => {
  test.use({ timezoneId: "America/Los_Angeles" });

  test("shows US prices and Los Angeles time, and remembers a switch to AU", async ({ page }) => {
    await page.goto("/pricing");
    await expect(pricing(page).getByText(/^\$\d/).first()).toBeVisible();
    await expect(pricing(page).getByText(/^Converted from/)).toHaveCount(0);
    await expect(page.getByRole("contentinfo").getByText(/^Los Angeles time:/)).toBeVisible();

    await page.getByRole("contentinfo").getByRole("button", { name: /^AU/ }).click();
    await expect(
      pricing(page)
        .getByText(/^A\$\d/)
        .first(),
    ).toBeVisible();
    await expect(page.getByRole("contentinfo").getByText(/^Sydney time:/)).toBeVisible();

    await page.reload();
    await expect(
      pricing(page)
        .getByText(/^A\$\d/)
        .first(),
    ).toBeVisible();
  });
});

test.describe("elsewhere", () => {
  test.use({ timezoneId: "Europe/London" });

  test("defaults to the US", async ({ page }) => {
    await page.goto("/templates");
    await expect(page.getByText(/^\$\d/).first()).toBeVisible();
    await expect(page.getByRole("contentinfo").getByText(/^New York time:/)).toBeVisible();
  });
});
