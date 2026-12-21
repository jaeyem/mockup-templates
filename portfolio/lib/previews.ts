import demos from "./template-demos.json";
import { isHostedTemplateUrl } from "./template-host";

/** The demo pages in public/previews, as listed by scripts/sync-templates.mjs at the last dev start or build. */
const available = new Set<string>(demos.demos);

export type PreviewTarget =
  /**
   * A demo shown framed on this site: at `href` (/preview/<slug>) and on the template's page, which frame `src`.
   * `src` is either a demo page in this app (/previews/<file>.html) or the template on the template host
   * (https://…/t/<slug>, see lib/template-host.ts).
   */
  | { kind: "internal"; href: string; src: string; hosted: boolean }
  /** A template hosted somewhere else: opened in a new tab. */
  | { kind: "external"; href: string }
  /** No demo page exists yet: the button reads "Preview coming soon". */
  | { kind: "missing" };

/** The demo file a stored address points at: "" means the template's own slug. Null for anything else. */
function demoFile(slug: string, url: string): string | null {
  if (url === "") return slug;
  return url.match(/^\/previews\/([a-z0-9-]+)\.html$/)?.[1] ?? null;
}

/**
 * Where "Live preview" goes for a template. Every button, the preview route and the admin use this,
 * so they can't disagree about whether a preview exists.
 */
export function previewTarget(t: { slug: string; livePreviewUrl: string }): PreviewTarget {
  const url = t.livePreviewUrl.trim();
  if (isHostedTemplateUrl(url)) return { kind: "internal", href: `/preview/${t.slug}`, src: url, hosted: true };
  if (/^https:\/\//.test(url)) return { kind: "external", href: url };
  const file = demoFile(t.slug, url);
  if (file && available.has(file))
    return { kind: "internal", href: `/preview/${t.slug}`, src: `/previews/${file}.html`, hosted: false };
  return { kind: "missing" };
}

/** True when an https:// address answers with a page (any status below 400) within six seconds. */
export async function externalPreviewWorks(url: string): Promise<boolean> {
  for (const method of ["HEAD", "GET"] as const) {
    try {
      const res = await fetch(url, { method, redirect: "follow", signal: AbortSignal.timeout(6000) });
      if (res.status < 400) return true;
      // Some hosts refuse HEAD; try a normal request before giving up.
      if (method === "HEAD" && (res.status === 405 || res.status === 403)) continue;
      return false;
    } catch {
      if (method === "GET") return false;
    }
  }
  return false;
}
