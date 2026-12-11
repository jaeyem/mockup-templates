/** Pages a sign-in may not return to: they'd loop, or aren't pages. */
const blocked = /^\/(api|login|signup|forgot-password|reset-password|two-factor|invite)(\/|$|\?)/;

/**
 * Validates a ?next= value so sign-in can only ever return to a page on this site: a path starting with one
 * slash, no protocol or host, no backslash tricks, and not an auth page.
 */
export function safeNext(value: unknown, fallback = "/dashboard"): string {
  if (typeof value !== "string" || value.length > 512) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  try {
    const base = "http://internal.invalid";
    const url = new URL(value, base);
    if (url.origin !== base) return fallback;
    const path = `${url.pathname}${url.search}${url.hash}`;
    return blocked.test(path) ? fallback : path;
  } catch {
    return fallback;
  }
}
