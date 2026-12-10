import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { site } from "@/lib/site";
import { getDb, hasDatabase } from "./client";
import {
  faqs,
  pricingPackages,
  projects,
  services,
  siteSettings,
  teamMembers,
  templates,
  testimonials,
  type Faq,
  type PricingPackage,
  type Project,
  type Service,
  type SiteSettings,
  type TeamMember,
  type Template,
  type Testimonial,
} from "./schema";
import {
  defaultSettings,
  seedFaqs,
  seedPricing,
  seedProjects,
  seedServices,
  seedTeam,
  seedTemplates,
} from "./seed-data";

export const tags = {
  projects: "projects",
  project: (slug: string) => `project:${slug}`,
  templates: "templates",
  template: (slug: string) => `template:${slug}`,
  services: "services",
  pricing: "pricing",
  faqs: "faqs",
  settings: "settings",
  testimonials: "testimonials",
  team: "team",
} as const;

/* Demo mode: without DATABASE_URL, public pages show the seed content so the site can be previewed. */

const demoDate = new Date("2026-01-01T00:00:00Z");

const demoProjects: Project[] = seedProjects.map((p, i) => ({
  id: i + 1,
  slug: p.slug,
  title: p.title,
  summary: p.summary,
  content: p.content ?? "",
  category: p.category,
  resultStat: p.resultStat ?? null,
  techStack: p.techStack ?? [],
  platform: p.platform ?? null,
  coverImage: p.coverImage ?? null,
  gallery: p.gallery ?? [],
  liveUrl: p.liveUrl ?? null,
  isFeatured: p.isFeatured ?? false,
  sortOrder: p.sortOrder ?? 0,
  status: p.status ?? "published",
  createdAt: demoDate,
  updatedAt: demoDate,
}));

const demoTemplates: Template[] = seedTemplates.map((t, i) => ({
  id: i + 1,
  slug: t.slug,
  name: t.name,
  businessType: t.businessType,
  description: t.description,
  features: t.features ?? [],
  startingPrice: t.startingPrice,
  previewImage: t.previewImage,
  mobilePreviewImage: t.mobilePreviewImage ?? null,
  previewUrlLabel: t.previewUrlLabel ?? "",
  accentColor: t.accentColor ?? "#ff6b2c",
  livePreviewUrl: t.livePreviewUrl ?? "",
  sortOrder: t.sortOrder ?? 0,
  isPublished: t.isPublished ?? true,
  createdAt: demoDate,
  updatedAt: demoDate,
}));

const demoServices: Service[] = seedServices.map((s, i) => ({
  id: i + 1,
  name: s.name,
  description: s.description,
  image: s.image ?? null,
  sortOrder: s.sortOrder ?? 0,
}));

const demoPricing: PricingPackage[] = seedPricing.map((p, i) => ({
  id: i + 1,
  name: p.name,
  summary: p.summary ?? "",
  priceUsd: p.priceUsd,
  priceAud: p.priceAud ?? null,
  isFromPrice: p.isFromPrice ?? false,
  billing: p.billing ?? "one_time",
  features: p.features ?? [],
  isHighlighted: p.isHighlighted ?? false,
  ctaLabel: p.ctaLabel ?? "Start a project",
  sortOrder: p.sortOrder ?? 0,
}));

const demoFaqs: Faq[] = seedFaqs.map((f, i) => ({
  id: i + 1,
  question: f.question,
  answer: f.answer,
  sortOrder: f.sortOrder ?? 0,
}));

const demoTeam: TeamMember[] = seedTeam.map((m, i) => ({
  id: i + 1,
  name: m.name,
  role: m.role ?? "Developer",
  photo: m.photo ?? null,
  shortBio: m.shortBio ?? "",
  sortOrder: m.sortOrder ?? 0,
  isVisible: m.isVisible ?? true,
}));

/* Projects */

export async function getPublishedProjects(): Promise<Project[]> {
  "use cache";
  cacheTag(tags.projects);
  cacheLife("days");
  if (!hasDatabase()) return demoProjects;
  return (await getDb())
    .select()
    .from(projects)
    .where(eq(projects.status, "published"))
    .orderBy(asc(projects.sortOrder), desc(projects.createdAt));
}

export async function getFeaturedProjects(limit = 4): Promise<Project[]> {
  "use cache";
  cacheTag(tags.projects);
  cacheLife("days");
  if (!hasDatabase()) return demoProjects.filter((p) => p.isFeatured).slice(0, limit);
  return (await getDb())
    .select()
    .from(projects)
    .where(and(eq(projects.status, "published"), eq(projects.isFeatured, true)))
    .orderBy(asc(projects.sortOrder))
    .limit(limit);
}

export async function getPublishedProject(slug: string): Promise<Project | null> {
  "use cache";
  cacheTag(tags.projects, tags.project(slug));
  cacheLife("days");
  if (!hasDatabase()) return demoProjects.find((p) => p.slug === slug) ?? null;
  const rows = await (
    await getDb()
  )
    .select()
    .from(projects)
    .where(and(eq(projects.slug, slug), eq(projects.status, "published")))
    .limit(1);
  return rows[0] ?? null;
}

/* Templates */

export async function getPublishedTemplates(): Promise<Template[]> {
  "use cache";
  cacheTag(tags.templates);
  cacheLife("days");
  if (!hasDatabase()) return demoTemplates;
  return (await getDb())
    .select()
    .from(templates)
    .where(eq(templates.isPublished, true))
    .orderBy(asc(templates.sortOrder), asc(templates.id));
}

export async function getPublishedTemplate(slug: string): Promise<Template | null> {
  "use cache";
  cacheTag(tags.templates, tags.template(slug));
  cacheLife("days");
  if (!hasDatabase()) return demoTemplates.find((t) => t.slug === slug) ?? null;
  const rows = await (
    await getDb()
  )
    .select()
    .from(templates)
    .where(and(eq(templates.slug, slug), eq(templates.isPublished, true)))
    .limit(1);
  return rows[0] ?? null;
}

/* Services, pricing, FAQ, settings */

export async function getServices(): Promise<Service[]> {
  "use cache";
  cacheTag(tags.services);
  cacheLife("days");
  if (!hasDatabase()) return demoServices;
  return (await getDb()).select().from(services).orderBy(asc(services.sortOrder), asc(services.id));
}

export async function getPricing(): Promise<PricingPackage[]> {
  "use cache";
  cacheTag(tags.pricing);
  cacheLife("days");
  if (!hasDatabase()) return demoPricing;
  return (await getDb())
    .select()
    .from(pricingPackages)
    .orderBy(asc(pricingPackages.sortOrder), asc(pricingPackages.id));
}

export async function getFaqs(): Promise<Faq[]> {
  "use cache";
  cacheTag(tags.faqs);
  cacheLife("days");
  if (!hasDatabase()) return demoFaqs;
  return (await getDb()).select().from(faqs).orderBy(asc(faqs.sortOrder), asc(faqs.id));
}

/** The settings row, falling back to defaults. The contact email falls back to NEXT_PUBLIC_CONTACT_EMAIL. */
export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(tags.settings);
  cacheLife("days");
  let row: SiteSettings | undefined;
  if (hasDatabase()) {
    [row] = await (await getDb()).select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
  }
  const settings = row ?? defaultSettings;
  return { ...settings, contactEmail: settings.contactEmail || site.fallbackEmail };
}

/* Testimonials */

export type PublicTestimonial = Pick<Testimonial, "id" | "clientName" | "businessName" | "quote" | "avatar"> & {
  projectSlug: string | null;
  projectTitle: string | null;
};

/** Visible testimonials only. Returns [] until real ones are added, which hides the section and the trust row. */
export async function getVisibleTestimonials(): Promise<PublicTestimonial[]> {
  "use cache";
  cacheTag(tags.testimonials);
  cacheLife("days");
  if (!hasDatabase()) return [];
  return (await getDb())
    .select({
      id: testimonials.id,
      clientName: testimonials.clientName,
      businessName: testimonials.businessName,
      quote: testimonials.quote,
      avatar: testimonials.avatar,
      projectSlug: projects.slug,
      projectTitle: projects.title,
    })
    .from(testimonials)
    .leftJoin(projects, eq(testimonials.projectId, projects.id))
    .where(eq(testimonials.isVisible, true))
    .orderBy(asc(testimonials.id));
}

/* Team */

/** Visible team members, in order. */
export async function getTeam(): Promise<TeamMember[]> {
  "use cache";
  cacheTag(tags.team);
  cacheLife("days");
  if (!hasDatabase()) return demoTeam;
  return (await getDb())
    .select()
    .from(teamMembers)
    .where(eq(teamMembers.isVisible, true))
    .orderBy(asc(teamMembers.sortOrder), asc(teamMembers.id));
}
