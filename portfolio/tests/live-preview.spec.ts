import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * "Live preview" must open a working preview from every place it appears:
 * the first and last slide of the home carousel, and the first and last tile on /templates.
 */

/** The preview page loaded: its bar is there and the demo inside the frame rendered. */
async function expectPreviewLoaded(page: Page) {
  await expect(page).toHaveURL(/\/preview\/[a-z0-9-]+$/);
  await expect(page.getByRole("toolbar", { name: "Template preview" })).toBeVisible();
  const frame = page.locator("iframe[title^='Live preview of']");
  await expect(frame).toBeAttached();
  await expect(frame.contentFrame().locator("body")).not.toBeEmpty({ timeout: 15_000 });
  await expect(page.getByRole("group", { name: "Device" }).getByRole("button", { pressed: true })).toHaveCount(1);
}

/** Clicks a link and checks the click really reached it (nothing on top swallowed it). */
async function clickPreview(page: Page, link: Locator) {
  await link.scrollIntoViewIfNeeded();
  await expect(link).toBeVisible();
  const href = await link.getAttribute("href");
  expect(href).toMatch(/^\/preview\/[a-z0-9-]+$/);
  await link.click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
}

/** Opens the home page and scrolls until the carousel fills the screen, as a visitor would. */
async function openCarousel(page: Page, isMobile: boolean) {
  await page.goto("/");
  const carousel = page.getByRole("region", { name: /^Ready-made templates\./ }).filter({ visible: true });
  await expect(carousel).toBeAttached();
  if (isMobile) {
    await carousel.evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 64 }));
    return;
  }
  await page.waitForLoadState("networkidle"); // smooth scrolling and the deck are hydrated
  await page.mouse.move(200, 400);
  for (let i = 0; i < 60; i++) {
    const top = (await carousel.boundingBox())!.y;
    if (top <= 80) break;
    await page.mouse.wheel(0, Math.min(600, top));
    await page.waitForTimeout(60);
  }
}

test.describe("home carousel", () => {
  test("first slide opens its live preview", async ({ page, isMobile }) => {
    await openCarousel(page, isMobile);
    const slide = page.getByRole("group", { name: /^Template 1 of \d+/ }).filter({ visible: true });
    await clickPreview(page, slide.getByRole("link", { name: isMobile ? "Preview" : "Live preview" }));
    await expectPreviewLoaded(page);
  });

  test("last slide opens its live preview", async ({ page, isMobile }) => {
    await openCarousel(page, isMobile);
    const carousel = page.getByRole("region", { name: /^Ready-made templates\./ }).filter({ visible: true });
    const total = await carousel.getByRole("group", { name: /^Template 1 of \d+/ }).getAttribute("aria-label");
    const count = Number(total!.match(/of (\d+)/)![1]);

    if (isMobile) {
      // Swipe the stack to its end.
      await carousel.evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
    } else {
      // Jump with the rail, as a person would.
      const dot = page.getByRole("navigation", { name: "Choose a template" }).getByRole("button").last();
      await dot.click();
      await expect(dot).toHaveAttribute("aria-current", "true");
    }

    const last = carousel.getByRole("group", { name: new RegExp(`^Template ${count} of ${count}`) });
    await expect(last).not.toHaveAttribute("inert");
    await clickPreview(page, last.getByRole("link", { name: isMobile ? "Preview" : "Live preview" }));
    await expectPreviewLoaded(page);
  });
});

test.describe("/templates", () => {
  for (const which of ["first", "last"] as const) {
    test(`${which} tile opens its live preview`, async ({ page }) => {
      await page.goto("/templates");
      const links = page.getByRole("link", { name: /^Live preview of / });
      await expect(links.first()).toBeVisible();
      await clickPreview(page, which === "first" ? links.first() : links.last());
      await expectPreviewLoaded(page);
    });
  }
});

test("preview bar closes back to where you came from", async ({ page }) => {
  await page.goto("/templates");
  await page
    .getByRole("link", { name: /^Live preview of / })
    .first()
    .click();
  await expectPreviewLoaded(page);
  await page.getByRole("link", { name: "Close preview" }).click();
  await expect(page).toHaveURL(/\/templates$/);
});

test("unknown preview shows the designed not-found page", async ({ page }) => {
  await page.goto("/preview/no-such-template");
  await expect(page.getByRole("heading", { name: "There's no template at this address." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Browse templates" })).toBeVisible();
});
