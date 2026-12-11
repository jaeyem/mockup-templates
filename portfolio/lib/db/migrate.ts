/**
 * Brings the database up to date. Runs before every `npm run dev` and `npm run build`,
 * so a Vercel deploy creates or updates the tables in the connected Neon database by itself.
 *
 * - Applies any migrations in lib/db/migrations that haven't run yet. Safe to run every time.
 * - Adds placeholder content to each table this run creates: every table on a brand-new database,
 *   or only the new tables when an update adds some. Content you've deleted from the admin never
 *   comes back on a later deploy.
 * - Removes the placeholder case studies earlier versions seeded (see retiredPlaceholderProjects).
 * - With no DATABASE_URL (demo mode) it does nothing.
 *
 *   npm run db:migrate
 */
import { config } from "dotenv";
import { sql } from "drizzle-orm";
import { applyRetention } from "../retention";
import { connect, type Database } from "./connect";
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
  // The retention periods promised in the privacy policy (lib/legal.ts).
  const { ipCleared, inquiriesDeleted } = await applyRetention(db);
  if (ipCleared || inquiriesDeleted) {
    console.log(
      `db:migrate: retention: cleared ${ipCleared} spam-check hashes, deleted ${inquiriesDeleted} old inquiries.`,
    );
  }
  process.exit(0);
}

main().catch((error: unknown) => {
  console.error("db:migrate failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
