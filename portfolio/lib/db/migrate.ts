/**
 * Brings the database up to date. Runs before every `npm run dev` and `npm run build`,
 * so a Vercel deploy creates or updates the tables in the connected Neon database by itself.
 *
 * - Applies any migrations in lib/db/migrations that haven't run yet. Safe to run every time.
 * - Adds the placeholder projects and services only to a brand-new database (one that has never
 *   been migrated). Content you've deleted from the admin never comes back on a later deploy.
 * - With no DATABASE_URL (demo mode) it does nothing.
 *
 *   npm run db:migrate
 */
import { config } from "dotenv";
import { sql } from "drizzle-orm";
import { connect, type Database } from "./connect";
import { seedDatabase } from "./seeding";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const migrationsFolder = "./lib/db/migrations";

/** True if this database has never had a migration applied. */
async function isFresh(db: Database): Promise<boolean> {
  const result = await db.execute<{ t: string | null }>(
    sql`select to_regclass('drizzle.__drizzle_migrations')::text as t`,
  );
  return result.rows[0]?.t == null;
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
  const fresh = await isFresh(db);
  await applyMigrations(url, db);
  console.log(`db:migrate: ${fresh ? "created the tables in a new database" : "database is up to date"}.`);

  if (fresh) {
    console.log("db:migrate: new database, adding placeholder content.");
    await seedDatabase(db, (m) => console.log(`db:migrate: ${m}`));
  }
  process.exit(0);
}

main().catch((error: unknown) => {
  console.error("db:migrate failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
