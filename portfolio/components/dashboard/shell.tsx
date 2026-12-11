"use client";

import { MoreHorizontal, PanelLeftClose, PanelLeftOpen, Search, X } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { openCommandPalette } from "@/components/command-center";
import { VertexMark } from "@/components/site/logo";
import { cn } from "@/lib/utils";
import { dashNav, isActiveItem, tabNav, type BadgeKey } from "./nav";
import { NotificationBell, type BellNotification } from "./notification-bell";
import { UserMenu, type ShellUser } from "./user-menu";

const SIDEBAR_KEY = "sv-sidebar-collapsed";
const sidebarListeners = new Set<() => void>();

function readCollapsed() {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === "1";
  } catch {
    return false;
  }
}

function setCollapsed(value: boolean) {
  try {
    localStorage.setItem(SIDEBAR_KEY, value ? "1" : "0");
  } catch {}
  sidebarListeners.forEach((l) => l());
}

function subscribeCollapsed(listener: () => void) {
  sidebarListeners.add(listener);
  return () => sidebarListeners.delete(listener);
}

export type Badges = Record<BadgeKey, number>;

function Badge({ count, collapsed }: { count: number; collapsed?: boolean }) {
  if (!count) return null;
  return collapsed ? (
    <span aria-hidden className="absolute top-1.5 right-1.5 size-2 rounded-full bg-accent" />
  ) : (
    <span className="nums ml-auto rounded-full bg-accent px-1.5 text-xs leading-5 font-semibold text-on-accent">
      {count > 99 ? "99+" : count}
    </span>
  );
}

const badgeText = (key: BadgeKey | undefined, badges: Badges) => {
  const n = key ? badges[key] : 0;
  if (!n) return "";
  return key === "unreadMessages" ? `, ${n} unread` : `, ${n} to pay`;
};

/**
 * The dashboard frame. Desktop: a sidebar that collapses to icons (remembered on this device). Phones: a bottom
 * tab bar with the four main sections and "More" for the rest. The bell and account menu sit top right.
 */
export function DashboardShell({
  user,
  badges,
  notifications,
  unreadNotifications,
  children,
}: {
  user: ShellUser;
  badges: Badges;
  notifications: BellNotification[];
  unreadNotifications: number;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const collapsed = useSyncExternalStore(subscribeCollapsed, readCollapsed, () => false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMoreOpen(false);
  }

  const moreItems = dashNav.filter((i) => !tabNav.includes(i.href));
  const moreActive = moreItems.some((i) => isActiveItem(pathname, i));

  return (
    <div className="min-h-dvh bg-canvas md:flex">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-accent px-5 py-2.5 font-medium text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-surface transition-[width] duration-300 ease-out md:flex",
          collapsed ? "w-[4.5rem]" : "w-60",
        )}
      >
        <Link
          href="/dashboard"
          className={cn(
            "flex h-16 items-center gap-2.5 px-5 text-lg font-semibold",
            collapsed && "justify-center px-0",
          )}
          aria-label="Dashboard home"
        >
          <VertexMark className="h-5" />
          {!collapsed && <span className="type-heading truncate">StudioVertix</span>}
        </Link>
        <nav aria-label="Dashboard" className="flex-1 overflow-y-auto px-3 py-2">
          <ul className="space-y-0.5">
            {dashNav.map((item) => {
              const active = isActiveItem(pathname, item);
              const count = item.badge ? badges[item.badge] : 0;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    title={collapsed ? item.label : undefined}
                    aria-label={collapsed ? `${item.label}${badgeText(item.badge, badges)}` : undefined}
                    className={cn(
                      "relative flex h-10 items-center gap-3 rounded-field px-3 text-base font-medium transition-colors duration-150",
                      collapsed && "justify-center px-0",
                      active ? "bg-raised text-fg" : "text-muted hover:bg-raised/60 hover:text-fg",
                    )}
                  >
                    {active && <span aria-hidden className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-accent" />}
                    <item.icon aria-hidden strokeWidth={1.75} className="size-[1.15rem] shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                    {!collapsed && count > 0 && <span className="sr-only">{badgeText(item.badge, badges)}</span>}
                    <Badge count={count} collapsed={collapsed} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className={cn("border-t border-line p-3", collapsed && "flex flex-col items-center")}>
          {!collapsed && (
            <Link href="/" className="mb-1 block rounded-field px-3 py-2 text-sm text-muted hover:text-fg">
              Back to the site
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-pressed={collapsed}
            className={cn(
              "flex h-10 items-center gap-3 rounded-field px-3 text-sm text-muted transition-colors hover:bg-raised/60 hover:text-fg",
              collapsed ? "w-10 justify-center px-0" : "w-full",
            )}
          >
            {collapsed ? (
              <PanelLeftOpen aria-hidden strokeWidth={1.75} className="size-[1.15rem]" />
            ) : (
              <>
                <PanelLeftClose aria-hidden strokeWidth={1.75} className="size-[1.15rem]" />
                Collapse
              </>
            )}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-canvas/85 px-5 backdrop-blur md:px-8">
          <Link href="/dashboard" className="flex items-center gap-2 md:hidden" aria-label="Dashboard home">
            <VertexMark className="h-5" />
          </Link>
          <p className="hidden truncate text-base text-muted md:block">{user.businessName || user.name}</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Search and jump"
              title="Search and jump (Ctrl K)"
              className="grid size-11 place-items-center rounded-full text-muted transition-colors hover:bg-raised hover:text-fg"
            >
              <Search aria-hidden strokeWidth={1.75} className="size-5" />
            </button>
            <NotificationBell initial={notifications} initialUnread={unreadNotifications} />
            <UserMenu user={user} />
          </div>
        </header>

        <main id="main" className="w-full max-w-6xl flex-1 px-5 pt-6 pb-28 md:px-8 md:pt-8 md:pb-16">
          {children}
        </main>
      </div>

      {/* Phone tab bar */}
      <nav
        aria-label="Dashboard"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <ul className="grid grid-cols-5">
          {dashNav
            .filter((i) => tabNav.includes(i.href))
            .map((item) => {
              const active = isActiveItem(pathname, item);
              const count = item.badge ? badges[item.badge] : 0;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium",
                      active ? "text-fg" : "text-muted",
                    )}
                  >
                    <span className="relative">
                      <item.icon aria-hidden strokeWidth={active ? 2.25 : 1.75} className="size-5" />
                      {count > 0 && (
                        <span aria-hidden className="absolute -top-0.5 -right-1 size-2 rounded-full bg-accent" />
                      )}
                    </span>
                    {item.label}
                    <span className="sr-only">{badgeText(item.badge, badges)}</span>
                    {active && <span aria-hidden className="absolute inset-x-5 top-0 h-0.5 rounded-full bg-accent" />}
                  </Link>
                </li>
              );
            })}
          <li>
            <Dialog.Root open={moreOpen} onOpenChange={setMoreOpen}>
              <Dialog.Trigger
                className={cn(
                  "relative flex h-16 w-full flex-col items-center justify-center gap-1 text-xs font-medium",
                  moreActive ? "text-fg" : "text-muted",
                )}
              >
                <span className="relative">
                  <MoreHorizontal aria-hidden strokeWidth={1.75} className="size-5" />
                  {badges.unpaidInvoices > 0 && (
                    <span aria-hidden className="absolute -top-0.5 -right-1 size-2 rounded-full bg-accent" />
                  )}
                </span>
                More
                {moreActive && <span aria-hidden className="absolute inset-x-5 top-0 h-0.5 rounded-full bg-accent" />}
              </Dialog.Trigger>
              <AnimatePresence>
                {moreOpen && (
                  <Dialog.Portal forceMount>
                    <Dialog.Overlay asChild forceMount>
                      <m.div
                        className="fixed inset-0 z-50 bg-black/60"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      />
                    </Dialog.Overlay>
                    <Dialog.Content asChild forceMount>
                      <m.div
                        className="fixed inset-x-0 bottom-0 z-50 rounded-t-panel border-t border-line bg-surface px-5 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ type: "spring", stiffness: 380, damping: 38 }}
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <Dialog.Title className="text-lg font-semibold">More</Dialog.Title>
                          <Dialog.Close
                            aria-label="Close"
                            className="grid size-11 place-items-center rounded-full text-muted hover:text-fg"
                          >
                            <X aria-hidden className="size-5" />
                          </Dialog.Close>
                        </div>
                        <Dialog.Description className="sr-only">The rest of your dashboard.</Dialog.Description>
                        <ul className="space-y-1">
                          {moreItems.map((item) => {
                            const count = item.badge ? badges[item.badge] : 0;
                            return (
                              <li key={item.href}>
                                <Link
                                  href={item.href}
                                  aria-current={isActiveItem(pathname, item) ? "page" : undefined}
                                  className="flex h-12 items-center gap-3 rounded-field px-3 text-base font-medium hover:bg-raised aria-[current=page]:bg-raised"
                                >
                                  <item.icon aria-hidden strokeWidth={1.75} className="size-5 text-muted" />
                                  {item.label}
                                  <Badge count={count} />
                                </Link>
                              </li>
                            );
                          })}
                          <li className="mt-2 border-t border-line pt-2">
                            <Link
                              href="/"
                              className="flex h-12 items-center rounded-field px-3 text-base text-muted hover:bg-raised"
                            >
                              Back to the site
                            </Link>
                          </li>
                          <li>
                            <SignOutButton className="flex h-12 w-full items-center rounded-field px-3 text-base text-muted hover:bg-raised" />
                          </li>
                        </ul>
                      </m.div>
                    </Dialog.Content>
                  </Dialog.Portal>
                )}
              </AnimatePresence>
            </Dialog.Root>
          </li>
        </ul>
      </nav>
    </div>
  );
}
