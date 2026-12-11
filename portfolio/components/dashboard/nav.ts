import {
  CreditCard,
  FileStack,
  FolderKanban,
  Heart,
  LayoutGrid,
  LifeBuoy,
  MessageSquare,
  Settings,
  SquarePlus,
  type LucideIcon,
} from "lucide-react";

export type BadgeKey = "unreadMessages" | "unpaidInvoices";

export type DashNavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean; badge?: BadgeKey };

export const dashNav: DashNavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid, exact: true },
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
  { href: "/dashboard/messages", label: "Messages", icon: MessageSquare, badge: "unreadMessages" },
  { href: "/dashboard/files", label: "Files", icon: FileStack },
  { href: "/dashboard/invoices", label: "Invoices", icon: CreditCard, badge: "unpaidInvoices" },
  { href: "/dashboard/care-plan", label: "Care plan", icon: LifeBuoy },
  { href: "/dashboard/saved", label: "Saved templates", icon: Heart },
  { href: "/dashboard/start", label: "Start a project", icon: SquarePlus },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

/** The four that sit in the phone's bottom bar; the rest live under "More". */
export const tabNav = ["/dashboard", "/dashboard/projects", "/dashboard/messages", "/dashboard/files"];

export function isActiveItem(pathname: string, item: Pick<DashNavItem, "href" | "exact">) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}
