import { sql } from "drizzle-orm";
import type { Database } from "./connect";
import * as schema from "./schema";
import { seedProjects, seedServices } from "./seed-data";

/**
 * Inserts placeholder projects and services. Safe to run more than once:
 * projects are matched by slug, and services are only added when the table is empty.
 * There are no testimonials on purpose: never seed quotes nobody said.
 */
export async function seedDatabase(db: Database, log: (message: string) => void = console.log) {
  const insertedProjects = await db
    .insert(schema.projects)
    .values(seedProjects)
    .onConflictDoNothing({ target: schema.projects.slug })
    .returning({ slug: schema.projects.slug });
  log(`Projects added: ${insertedProjects.length} (existing slugs were left alone)`);

  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(schema.services);
  if (count === 0) {
    await db.insert(schema.services).values(seedServices);
    log(`Services added: ${seedServices.length}`);
  } else {
    log(`Services skipped: the table already has ${count} rows`);
  }
  log("Every seeded item is placeholder content: replace it from /admin.");
}
