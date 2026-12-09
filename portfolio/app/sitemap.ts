import type { MetadataRoute } from "next";
import { getPublishedProjects, getPublishedTemplates } from "@/lib/db/queries";
import { site } from "@/lib/site";

const pages: [path: string, priority: number][] = [
  ["", 1],
  ["/work", 0.8],
  ["/templates", 0.8],
  ["/pricing", 0.8],
  ["/contact", 0.9],
  ["/services", 0.7],
  ["/about", 0.6],
  ["/privacy", 0.2],
  ["/terms", 0.2],
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, templates] = await Promise.all([getPublishedProjects(), getPublishedTemplates()]);
  return [
    ...pages.map(([path, priority]) => ({
      url: `${site.url}${path}`,
      changeFrequency: "monthly" as const,
      priority,
    })),
    ...templates.map((t) => ({
      url: `${site.url}/templates/${t.slug}`,
      lastModified: t.updatedAt,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
    ...projects.map((p) => ({
      url: `${site.url}/work/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
