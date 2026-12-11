"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { m, useReducedMotion } from "motion/react";
import { AccountLink } from "@/components/site/account-link";
import { AvailabilityBadge } from "@/components/site/availability-badge";
import { Logo } from "@/components/site/logo";
import { MobileMenu } from "@/components/site/mobile-menu";
import { ButtonLink } from "@/components/ui/button";
import { instant, spring } from "@/lib/motion";
import { isActive, navItems } from "@/lib/nav";
import { markSitePage } from "@/lib/nav-history";
import { cn } from "@/lib/utils";

export type HeaderProps = { availability: string | null; email: string };

/**
 * The path is URL data, so it's read inside Suspense. A route regenerated per request (after an admin
 * save, say) renders the bar without an active link first, then fills it in; prerendered routes already
 * know their path and never show the fallback.
 */
export function Header(props: HeaderProps) {
  return (
    <Suspense fallback={<HeaderView {...props} pathname={null} />}>
      <HeaderWithPath {...props} />
    </Suspense>
  );
}

function HeaderWithPath(props: HeaderProps) {
  return <HeaderView {...props} pathname={usePathname()} />;
}

function HeaderView({ availability, email, pathname }: HeaderProps & { pathname: string | null }) {
  const reduce = useReducedMotion();
  useEffect(markSitePage, []); // lets the preview page's Close go back instead of away

  // Past the first few pixels the bar turns to frosted glass. Only a layer's opacity changes.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 h-[var(--header-h)]">
      <div
        aria-hidden
        className={cn(
          "absolute inset-0 -z-10 border-b border-line bg-canvas/75 backdrop-blur-xl backdrop-saturate-150 transition-opacity duration-300",
          scrolled ? "opacity-100" : "opacity-0",
        )}
      />
      <div className="container-page flex h-full items-center justify-between gap-6">
        <Logo className="text-base" />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative block rounded-full px-3.5 py-2 text-base transition-colors duration-150",
                      active ? "text-fg" : "text-muted hover:text-fg",
                    )}
                  >
                    {active && (
                      // One marker shared by every link, so it slides to the new page.
                      <m.span
                        layoutId="nav-active"
                        aria-hidden
                        className="absolute inset-0 -z-10 rounded-full bg-raised"
                        transition={reduce ? instant : spring}
                      />
                    )}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          {availability && <AvailabilityBadge text={availability} className="hidden xl:inline-flex" />}
          <AccountLink className="rounded-full px-1 py-2 text-base whitespace-nowrap text-muted hover:text-fg" />
          <ButtonLink href="/contact">Start a project</ButtonLink>
        </div>

        <MobileMenu availability={availability} email={email} pathname={pathname} />
      </div>
    </header>
  );
}
