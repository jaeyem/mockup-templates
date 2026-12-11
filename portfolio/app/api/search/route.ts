import { getPublishedProjects, getPublishedTemplates } from "@/lib/db/queries";

/** What the command palette can jump to besides the fixed pages: published templates and case studies. */
export async function GET() {
  const [templates, projects] = await Promise.all([getPublishedTemplates(), getPublishedProjects()]);
  return Response.json(
    {
      templates: templates.map((t) => ({ slug: t.slug, name: t.name, businessType: t.businessType })),
      projects: projects.map((p) => ({ slug: p.slug, title: p.title, category: p.category })),
    },
    { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" } },
  );
}
