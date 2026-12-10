import "server-only";
import { asc, count, desc, eq } from "drizzle-orm";
import { getDb } from "./client";
import {
  faqs,
  inquiries,
  pricingPackages,
  projects,
  services,
  siteSettings,
  teamMembers,
  templates,
  testimonials,
  type InquiryStatus,
} from "./schema";

/** Uncached reads for the admin dashboard. Callers must check admin access first. */

export async function listProjects() {
  return (await getDb()).select().from(projects).orderBy(asc(projects.sortOrder), desc(projects.createdAt));
}

export async function getProjectById(id: number) {
  const [row] = await (await getDb()).select().from(projects).where(eq(projects.id, id)).limit(1);
  return row ?? null;
}

export async function listServices() {
  return (await getDb()).select().from(services).orderBy(asc(services.sortOrder), asc(services.id));
}

export async function getServiceById(id: number) {
  const [row] = await (await getDb()).select().from(services).where(eq(services.id, id)).limit(1);
  return row ?? null;
}

export async function listTestimonials() {
  return (await getDb())
    .select({
      id: testimonials.id,
      clientName: testimonials.clientName,
      businessName: testimonials.businessName,
      quote: testimonials.quote,
      isVisible: testimonials.isVisible,
      projectTitle: projects.title,
    })
    .from(testimonials)
    .leftJoin(projects, eq(testimonials.projectId, projects.id))
    .orderBy(asc(testimonials.id));
}

export async function getTestimonialById(id: number) {
  const [row] = await (await getDb()).select().from(testimonials).where(eq(testimonials.id, id)).limit(1);
  return row ?? null;
}

export async function listInquiries(status?: InquiryStatus) {
  const db = await getDb();
  const query = db
    .select({
      id: inquiries.id,
      name: inquiries.name,
      businessName: inquiries.businessName,
      email: inquiries.email,
      message: inquiries.message,
      status: inquiries.status,
      isRead: inquiries.isRead,
      createdAt: inquiries.createdAt,
      packageName: pricingPackages.name,
      templateName: templates.name,
    })
    .from(inquiries)
    .leftJoin(pricingPackages, eq(inquiries.packageId, pricingPackages.id))
    .leftJoin(templates, eq(inquiries.templateId, templates.id))
    .$dynamic();
  if (status) query.where(eq(inquiries.status, status));
  return query.orderBy(desc(inquiries.createdAt)).limit(200);
}

export async function getInquiryById(id: number) {
  const [row] = await (
    await getDb()
  )
    .select({
      inquiry: inquiries,
      packageName: pricingPackages.name,
      templateName: templates.name,
      templateSlug: templates.slug,
    })
    .from(inquiries)
    .leftJoin(pricingPackages, eq(inquiries.packageId, pricingPackages.id))
    .leftJoin(templates, eq(inquiries.templateId, templates.id))
    .where(eq(inquiries.id, id))
    .limit(1);
  return row ?? null;
}

export async function getDashboardCounts() {
  const db = await getDb();
  const [[p], [unread], byStatus] = await Promise.all([
    db.select({ n: count() }).from(projects),
    db.select({ n: count() }).from(inquiries).where(eq(inquiries.isRead, false)),
    db.select({ status: inquiries.status, n: count() }).from(inquiries).groupBy(inquiries.status),
  ]);
  const status = Object.fromEntries(byStatus.map((r) => [r.status, r.n])) as Partial<Record<InquiryStatus, number>>;
  return { projects: p?.n ?? 0, unread: unread?.n ?? 0, status };
}

export async function listTemplates() {
  return (await getDb()).select().from(templates).orderBy(asc(templates.sortOrder), asc(templates.id));
}

export async function getTemplateById(id: number) {
  const [row] = await (await getDb()).select().from(templates).where(eq(templates.id, id)).limit(1);
  return row ?? null;
}

export async function listPackages() {
  return (await getDb())
    .select()
    .from(pricingPackages)
    .orderBy(asc(pricingPackages.sortOrder), asc(pricingPackages.id));
}

export async function getPackageById(id: number) {
  const [row] = await (await getDb()).select().from(pricingPackages).where(eq(pricingPackages.id, id)).limit(1);
  return row ?? null;
}

export async function listFaqs() {
  return (await getDb()).select().from(faqs).orderBy(asc(faqs.sortOrder), asc(faqs.id));
}

export async function getFaqById(id: number) {
  const [row] = await (await getDb()).select().from(faqs).where(eq(faqs.id, id)).limit(1);
  return row ?? null;
}

/** The settings row as stored (no fallbacks), or null before the first save. */
export async function getStoredSettings() {
  const [row] = await (await getDb()).select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
  return row ?? null;
}

export async function listTeam() {
  return (await getDb()).select().from(teamMembers).orderBy(asc(teamMembers.sortOrder), asc(teamMembers.id));
}

export async function getTeamMemberById(id: number) {
  const [row] = await (await getDb()).select().from(teamMembers).where(eq(teamMembers.id, id)).limit(1);
  return row ?? null;
}
