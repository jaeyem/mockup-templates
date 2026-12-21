/**
 * The template host: a separate site (its own repository) that serves the live, interactive templates at
 * /t/<slug>. The preview pages here frame it. Change the address with NEXT_PUBLIC_TEMPLATE_HOST_URL.
 *
 * The host only lets studiovertix.com frame it, posts { type: "template-ready" | "template-navigate", slug, path }
 * to this site, and answers { type: "viewer-hello" } with template-ready. Its catalogue is at /templates.json.
 */
export const TEMPLATE_HOST_URL = (
  process.env.NEXT_PUBLIC_TEMPLATE_HOST_URL || "https://template-business-website.vercel.app"
).replace(/\/+$/, "");

export const TEMPLATE_HOST_ORIGIN = new URL(TEMPLATE_HOST_URL).origin;

/** True for a template page on the host, like https://template-business-website.vercel.app/t/plumber-modern. */
export function isHostedTemplateUrl(url: string): boolean {
  if (!URL.canParse(url)) return false;
  const u = new URL(url);
  return u.origin === TEMPLATE_HOST_ORIGIN && /^\/t\/[a-z0-9-]+(\/[a-z0-9-]+)*\/?$/.test(u.pathname);
}

/** The address of a template on the host. */
export const hostedTemplateUrl = (slug: string) => `${TEMPLATE_HOST_URL}/t/${slug}`;
