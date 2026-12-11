"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** The admin pages, in their nav groups. Also listed in the command palette. */
export const adminNavGroups = [
  [
    { href: "/admin", label: "Overview", exact: true },
    { href: "/admin/inquiries", label: "Inquiries" },
    { href: "/admin/clients", label: "Clients", also: "/admin/client-projects" },
    { href: "/admin/messages", label: "Messages" },
    { href: "/admin/invoices", label: "Invoices" },
    { href: "/admin/activity", label: "Activity" },
  ],
  [
    { href: "/admin/projects", label: "Projects" },
    { href: "/admin/templates", label: "Templates" },
    { href: "/admin/services", label: "Services" },
    { href: "/admin/pricing", label: "Pricing" },
    { href: "/admin/testimonials", label: "Testimonials" },
    { href: "/admin/team", label: "Team" },
    { href: "/admin/faqs", label: "FAQ" },
  ],
  [{ href: "/admin/settings", label: "Settings" }],
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin">
      <ul className="flex gap-1 overflow-x-auto md:flex-col">
        {adminNavGroups.map((group, g) =>
          group.map((item, i) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href) || ("also" in item && !!item.also && pathname.startsWith(item.also));
            return (
              <li
                key={item.href}
                className={g > 0 && i === 0 ? "md:mt-4 md:border-t md:border-line md:pt-4" : undefined}
              >
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-field px-3 py-2 text-base font-medium whitespace-nowrap transition-colors duration-150 ${active ? "bg-raised text-fg" : "text-muted hover:bg-raised hover:text-fg"}`}
                >
                  {item.label}
                </Link>
              </li>
            );
          }),
        )}
      </ul>
    </nav>
  );
}
