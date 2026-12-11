/**
 * Only for generating the auth tables with the Better Auth CLI:
 *
 *   npx auth@1.7.30 generate --config scripts/auth-schema.config.ts --output lib/db/auth-schema.ts --yes
 *
 * It lists just the options that change the schema (extra user fields and the plugins that add tables).
 * The real configuration is lib/auth/server.ts. After regenerating, run `npm run db:generate`.
 */
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { magicLink, twoFactor } from "better-auth/plugins";
import { drizzle } from "drizzle-orm/pg-proxy";
import { userAdditionalFields } from "../lib/auth/fields";

const db = drizzle(async () => ({ rows: [] }));

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg" }),
  emailAndPassword: { enabled: true },
  user: { additionalFields: userAdditionalFields },
  rateLimit: { storage: "database" },
  plugins: [twoFactor(), magicLink({ sendMagicLink: async () => {} })],
});
