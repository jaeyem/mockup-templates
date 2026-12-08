import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { getDb, hasDatabase } from "./client";
import { projects, services, testimonials, type Project, type Service, type Testimonial } from "./schema";
import { seedProjects, seedServices } from "./seed-data";

export const tags = {
  projects: "projects",
  project: (slug: string) => `project:${slug}`,
  services: "services",
  testimonials: "testimonials",
} as const;

const demoDate = new Date("2026-01-01T00:00:00Z");

const demoProjects: Project[] = seedProjects.map((p, i) => ({
  id: i + 1,
  slug: p.slug,
  title: p.title,
  summary: p.summary,
  content: p.content ?? "",
  category: p.category,
  techStack: p.techStack ?? [],
  coverImage: p.coverImage ?? null,
  gallery: p.gallery ?? [],
  liveUrl: p.liveUrl ?? null,
  isFeatured: p.isFeatured ?? false,
  sortOrder: p.sortOrder ?? 0,
  status: p.status ?? "published",
  createdAt: demoDate,
  updatedAt: demoDate,
}));

const demoServices: Service[] = seedServices.map((s, i) => ({
  id: i + 1,
  name: s.name,
  description: s.description,
  features: s.features ?? [],
  startingPrice: s.startingPrice ?? null,
  timeline: s.timeline,
  sortOrder: s.sortOrder ?? 0,
}));

/** Published projects in display order. */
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

export async function getServices(): Promise<Service[]> {
  "use cache";
  cacheTag(tags.services);
  cacheLife("days");
  if (!hasDatabase()) return demoServices;
  return (await getDb()).select().from(services).orderBy(asc(services.sortOrder), asc(services.id));
}

export type PublicTestimonial = Pick<Testimonial, "id" | "clientName" | "businessName" | "quote"> & {
  projectSlug: string | null;
  projectTitle: string | null;
};

/** Visible testimonials only. Returns [] until real ones are added, which hides the section. */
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
      projectSlug: projects.slug,
      projectTitle: projects.title,
    })
    .from(testimonials)
    .leftJoin(projects, eq(testimonials.projectId, projects.id))
    .where(eq(testimonials.isVisible, true))
    .orderBy(asc(testimonials.id));
}
