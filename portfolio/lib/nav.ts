export const navItems = [
  { href: "/work", label: "Work" },
  { href: "/templates", label: "Templates" },
  { href: "/services", label: "Services" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

/** `pathname` is null while the path is still unknown (the Suspense fallback): nothing is active. */
export function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}
