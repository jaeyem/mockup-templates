/**
 * Brings the database up to date. Runs before every `npm run dev` and `npm run build`,
 * so a Vercel deploy creates or updates the tables in the connected Neon database by itself.
 *
 * - Applies any migrations in lib/db/migrations that haven't run yet. Safe to run every time.
 * - Adds placeholder content to each table this run creates: every table on a brand-new database,
 *   or only the new tables when an update adds some. Content you've deleted from the admin never
 *   comes back on a later deploy.
 * - Removes the placeholder case studies earlier versions seeded (see retiredPlaceholderProjects).
 * - Makes sure the admin account (ADMIN_EMAIL) exists with the admin role. It starts without a password:
 *   set one with "Forgot your password?" at /login, then set up two-factor when asked.
 * - With no DATABASE_URL (demo mode) it does nothing.
 *
 *   npm run db:migrate
 */
import { randomUUID } from "node:crypto";
import { config } from "dotenv";
import { eq, sql } from "drizzle-orm";
import { applyRetention } from "../retention";
import { connect, type Database } from "./connect";
import { activityLog, user } from "./schema";
import { removeRetiredPlaceholders, seedDatabase, seededTables, type SeededTable } from "./seeding";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const migrationsFolder = "./lib/db/migrations";

/** The content tables that exist right now. */
async function existingTables(db: Database): Promise<Set<SeededTable>> {
  const found = new Set<SeededTable>();
  for (const table of seededTables) {
    const name = `public.${table}`;
    const result = await db.execute<{ t: string | null }>(sql`select to_regclass(${name})::text as t`);
    if (result.rows[0]?.t != null) found.add(table);
  }
  return found;
}

async function applyMigrations(url: string, db: Database) {
  if (url.startsWith("pglite:")) {
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    // connect() returns the shared Drizzle type; underneath it's the PGlite driver.
    await migrate(db as unknown as Parameters<typeof migrate>[0], { migrationsFolder });
  } else {
    const { migrate } = await import("drizzle-orm/neon-http/migrator");
    await migrate(db, { migrationsFolder });
  }
}

/**
 * The admin used to be whoever signed in with Google as ADMIN_EMAIL, with no database record. Now admin is a
 * role on a real account: this creates that account (verified, no password yet) or promotes an existing one.
 */
async function ensureAdmin(db: Database, log: (m: string) => void) {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!email || email === "you@example.com") return;
  const [existing] = await db.select({ id: user.id, role: user.role }).from(user).where(eq(user.email, email));
  if (!existing) {
    const id = randomUUID();
    await db.insert(user).values({ id, name: "Admin", email, emailVerified: true, role: "admin" });
    await db
      .insert(activityLog)
      .values({ action: "role_changed", userId: id, detail: { role: "admin", by: "deploy" } });
    log('created the admin account for ADMIN_EMAIL. Set its password with "Forgot your password?" at /login.');
  } else if (existing.role !== "admin") {
    await db.update(user).set({ role: "admin", emailVerified: true }).where(eq(user.id, existing.id));
    await db
      .insert(activityLog)
      .values({ action: "role_changed", userId: existing.id, detail: { role: "admin", by: "deploy" } });
    log("gave the ADMIN_EMAIL account the admin role.");
  }
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.log("db:migrate: no DATABASE_URL, so there's no database to update (demo mode).");
    process.exit(0);
  }

  const db = await connect(url);
  const before = await existingTables(db);
  await applyMigrations(url, db);
  const created = seededTables.filter((t) => !before.has(t));

  if (created.length === 0) {
    console.log("db:migrate: database is up to date.");
  } else {
    console.log(`db:migrate: created ${created.join(", ")}. Adding placeholder content to them.`);
    await seedDatabase(db, (m) => console.log(`db:migrate: ${m}`), created);
  }
  if (before.has("projects")) await removeRetiredPlaceholders(db, (m) => console.log(`db:migrate: ${m}`));
  await ensureAdmin(db, (m) => console.log(`db:migrate: ${m}`));
  // The retention periods promised in the privacy policy (lib/legal.ts).
  const { ipCleared, inquiriesDeleted, activityDeleted, sessionsDeleted } = await applyRetention(db);
  if (ipCleared || inquiriesDeleted || activityDeleted || sessionsDeleted) {
    console.log(
      `db:migrate: retention: cleared ${ipCleared} spam-check hashes, deleted ${inquiriesDeleted} old inquiries, ` +
        `${activityDeleted} old security log entries and ${sessionsDeleted} expired sessions.`,
    );
  }
  process.exit(0);
}

main().catch((error: unknown) => {
  console.error("db:migrate failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
