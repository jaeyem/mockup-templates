/**
 * Runs before the test server starts (see playwright.config.ts): gives the e2e project owner a client
 * account with a sample project, so the access tests have someone else's project to try to open.
 * Local PGlite databases only; anywhere else it does nothing. Safe to run again: the seed adds nothing
 * for an email it has already filled.
 */
import { spawnSync } from "node:child_process";
import { config } from "dotenv";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

if (!process.env.DATABASE_URL?.startsWith("pglite:")) {
  console.log("e2e seed skipped: not a local PGlite database.");
  process.exit(0);
}

const result = spawnSync(
  "npx",
  ["tsx", "lib/db/seed-demo-client.ts", "e2e-owner@example.com", "E2e-owner-harbour-26"],
  {
    stdio: "inherit",
    shell: process.platform === "win32",
  },
);
process.exit(result.status ?? 1);
