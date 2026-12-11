import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end checks for the parts of the site people click most.
 *
 *   npx playwright test                      # builds nothing; seeds, then starts `npm start` on :3200
 *   BASE_URL=http://localhost:3000 npx playwright test   # test a server you already run
 *
 * Run `npm run build` first: the tests run against the production server. The account tests read emails
 * from the local outbox, so the server needs MAIL_OUTBOX (set in .env.local) and no Resend key, and a local
 * PGlite database: tests/setup/seed.mjs gives the access tests a client with a project before the server
 * starts. Testing a server you started yourself? Run `node tests/setup/seed.mjs` before starting it, and
 * start it with E2E_NO_RATE_LIMIT=1, or the sign-in rate limit will stop the account tests part way.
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
    : {
        command: `node tests/setup/seed.mjs && npm start -- -p ${port}`,
        url: baseURL,
        reuseExistingServer: true,
        timeout: 120_000,
        // The account tests sign up and in many times from one address; see rateLimit in lib/auth/server.tsx.
        env: { E2E_NO_RATE_LIMIT: "1" },
      },
});
