/**
 * Whether this visit has shown a site page before the current one, without reloading.
 *
 * `document.referrer` only changes on full page loads, so after an in-app link it still names whatever
 * page the visitor first arrived from (or nothing). Module state lives as long as the app's JavaScript,
 * which is exactly one visit's worth of client-side navigation.
 */
let sawSitePage = false;

export function markSitePage() {
  sawSitePage = true;
}

/** True when going back would land on one of our own pages. */
export function cameFromSite() {
  if (sawSitePage) return true;
  const ref = document.referrer;
  return !!ref && new URL(ref).origin === window.location.origin && window.history.length > 1;
}
