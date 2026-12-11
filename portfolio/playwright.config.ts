import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end checks for the parts of the site people click most.
 *
 *   npx playwright test                      # builds nothing; starts `npm start` on :3200
 *   BASE_URL=http://localhost:3000 npx playwright test   # test a server you already run
 *
 * Run `npm run build` first: the tests run against the production server.
 */
const port = 3200;
const baseURL = process.env.BASE_URL ?? `http://localhost:${port}`;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false, // PGlite is single-process; one server, one worker.
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  expect: { timeout: 10_000 }, // a cold server optimises images on first request
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : { command: `npm start -- -p ${port}`, url: baseURL, reuseExistingServer: true, timeout: 120_000 },
});
