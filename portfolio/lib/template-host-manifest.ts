import "server-only";
import { cacheLife } from "next/cache";
import { TEMPLATE_HOST_URL } from "@/lib/template-host";

export type HostedTemplateInfo = { business: string; themeColor?: string };

type ManifestEntry = { slug?: unknown; business?: unknown; themeColor?: unknown };

/**
 * A hosted template's fictional business name and theme color, from the host's manifest
 * (/api/templates.json). The preview's address bars and phone status bar use them.
 * Null when the host can't be reached or doesn't list the template: the preview falls back to the
 * template's own name.
 */
export async function getHostedTemplateInfo(slug: string): Promise<HostedTemplateInfo | null> {
  "use cache";
  cacheLife("hours");
  try {
    const res = await fetch(`${TEMPLATE_HOST_URL}/api/templates.json`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const manifest = (await res.json()) as { templates?: ManifestEntry[] };
    const entry = manifest.templates?.find((t) => t.slug === slug);
    if (!entry || typeof entry.business !== "string" || !entry.business.trim()) return null;
    const themeColor =
      typeof entry.themeColor === "string" && /^#[0-9a-f]{6}$/i.test(entry.themeColor) ? entry.themeColor : undefined;
    return { business: entry.business.trim(), themeColor };
  } catch {
    return null;
  }
}
