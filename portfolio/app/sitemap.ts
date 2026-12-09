import type { MetadataRoute } from "next";
import { getPublishedProjects } from "@/lib/db/queries";
import { site } from "@/lib/site";
import { siteTemplates } from "@/lib/templates";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getPublishedProjects();
  const pages = ["", "/templates", "/work", "/services", "/about", "/contact"].map((path) => ({
    url: `${site.url}${path}`,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : path === "/contact" ? 0.9 : 0.7,
  }));
  return [
    ...pages,
    ...siteTemplates.map((t) => ({
      url: `${site.url}/templates/${t.slug}`,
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
