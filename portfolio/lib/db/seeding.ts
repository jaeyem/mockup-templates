import { and, eq, inArray, like, or, sql } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import type { Database } from "./connect";
import * as schema from "./schema";
import {
  defaultSettings,
  retiredPlaceholderProjects,
  seedFaqs,
  seedPricing,
  seedProjects,
  seedServices,
  seedTeam,
  allSeedTemplates,
} from "./seed-data";

/** Tables that get placeholder content. Testimonials are left out on purpose: never seed quotes nobody said. */
export const seededTables = [
  "projects",
  "templates",
  "services",
  "pricing_packages",
  "faqs",
  "site_settings",
  "team_members",
] as const;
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

  if (want.has("projects") && seedProjects.length > 0) {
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
      .values(allSeedTemplates)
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
  if (want.has("team_members")) await fillIfEmpty("Team members", schema.teamMembers, seedTeam);

  if (want.has("site_settings")) {
    await db
      .insert(schema.siteSettings)
      .values({ ...defaultSettings, contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "" })
      .onConflictDoNothing({ target: schema.siteSettings.id });
    log("Settings ready");
  }
  log("Everything seeded except the templates and the team is placeholder content: replace it from /admin.");
}

/**
 * Deletes the placeholder case studies earlier versions seeded, and points services that used their
 * screenshots at template thumbnails. Only touches a seeded project while it is still a placeholder
 * (it has the placeholder note or placeholder images), so a rewritten one is kept. Safe to run every time.
 */
export async function removeRetiredPlaceholders(db: Database, log: (message: string) => void = console.log) {
  const { slugs, contentMarker, imagePrefix, serviceImages } = retiredPlaceholderProjects;
  const removed = await db
    .delete(schema.projects)
    .where(
      and(
        inArray(schema.projects.slug, slugs),
        or(like(schema.projects.content, `%${contentMarker}%`), like(schema.projects.coverImage, `${imagePrefix}%`)),
      ),
    )
    .returning({ slug: schema.projects.slug });
  if (removed.length > 0) log(`Placeholder projects removed: ${removed.map((p) => p.slug).join(", ")}`);

  for (const [from, to] of Object.entries(serviceImages)) {
    await db.update(schema.services).set({ image: to }).where(eq(schema.services.image, from));
  }
}
