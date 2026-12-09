import { sql } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import type { Database } from "./connect";
import * as schema from "./schema";
import { defaultSettings, seedFaqs, seedPricing, seedProjects, seedServices, seedTemplates } from "./seed-data";

/** Tables that get placeholder content. Testimonials are left out on purpose: never seed quotes nobody said. */
export const seededTables = ["projects", "templates", "services", "pricing_packages", "faqs", "site_settings"] as const;
export type SeededTable = (typeof seededTables)[number];

async function isEmpty(db: Database, table: PgTable) {
  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(table);
  return n === 0;
}

/**
 * Inserts placeholder content into the given tables. Safe to run more than once:
 * projects and templates are matched by slug, the settings row by id, and services,
 * pricing and FAQs are only added to an empty table.
 */
export async function seedDatabase(
  db: Database,
  log: (message: string) => void = console.log,
  tables: readonly SeededTable[] = seededTables,
) {
  const want = new Set(tables);

  if (want.has("projects")) {
    const rows = await db
      .insert(schema.projects)
      .values(seedProjects)
      .onConflictDoNothing({ target: schema.projects.slug })
      .returning({ id: schema.projects.id });
    log(`Projects added: ${rows.length} (existing slugs were left alone)`);
  }
  if (want.has("templates")) {
    const rows = await db
      .insert(schema.templates)
      .values(seedTemplates)
      .onConflictDoNothing({ target: schema.templates.slug })
      .returning({ id: schema.templates.id });
    log(`Templates added: ${rows.length} (existing slugs were left alone)`);
  }

  const fillIfEmpty = async (name: string, table: PgTable, values: Record<string, unknown>[]) => {
    if (await isEmpty(db, table)) {
      await db.insert(table).values(values);
      log(`${name} added: ${values.length}`);
    } else {
      log(`${name} skipped: the table already has rows`);
    }
  };
  if (want.has("services")) await fillIfEmpty("Services", schema.services, seedServices);
  if (want.has("pricing_packages")) await fillIfEmpty("Pricing packages", schema.pricingPackages, seedPricing);
  if (want.has("faqs")) await fillIfEmpty("FAQs", schema.faqs, seedFaqs);

  if (want.has("site_settings")) {
    await db
      .insert(schema.siteSettings)
      .values({ ...defaultSettings, contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "" })
      .onConflictDoNothing({ target: schema.siteSettings.id });
    log("Settings ready");
  }
  log("Everything seeded except the templates is placeholder content: replace it from /admin.");
}
