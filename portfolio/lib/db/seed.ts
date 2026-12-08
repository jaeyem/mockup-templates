/**
 * Inserts placeholder projects and services. Safe to run more than once:
 * projects are matched by slug, and services are only added when the table is empty.
 * There are no testimonials on purpose: never seed quotes nobody said.
 *
 *   npm run db:seed
 */
import { config } from "dotenv";
import { sql } from "drizzle-orm";
import { connect } from "./connect";
import * as schema from "./schema";
import { seedProjects, seedServices } from "./seed-data";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is not set. Add it to .env.local, then run this again.");
    process.exit(1);
  }
  const db = await connect(url);

  const insertedProjects = await db
    .insert(schema.projects)
    .values(seedProjects)
    .onConflictDoNothing({ target: schema.projects.slug })
    .returning({ slug: schema.projects.slug });
  console.log(`Projects added: ${insertedProjects.length} (existing slugs were left alone)`);

  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(schema.services);
  if (count === 0) {
    await db.insert(schema.services).values(seedServices);
    console.log(`Services added: ${seedServices.length}`);
  } else {
    console.log(`Services skipped: the table already has ${count} rows`);
  }

  console.log("Done. Every seeded item is placeholder content: replace it from /admin.");
  process.exit(0);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
