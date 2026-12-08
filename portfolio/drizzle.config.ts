import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const url = process.env.DATABASE_URL ?? "";
const local = url.startsWith("pglite:");

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./lib/db/migrations",
  dialect: "postgresql",
  ...(local
    ? { driver: "pglite" as const, dbCredentials: { url: url.slice("pglite:".length) } }
    : { dbCredentials: { url } }),
  strict: true,
  verbose: true,
});
