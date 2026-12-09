"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { ButtonLink } from "@/components/ui/button";
import { duration, easeOut, instant, spring } from "@/lib/motion";

const nav = [
  { href: "/templates", label: "Templates" },
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
] as const;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const reduce = useReducedMotion();

  // Close the mobile menu after navigating. Adjusting state during render is React's
  // recommended alternative to an effect for this.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Past the first few pixels the bar turns to frosted glass.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-steel-light">
      {/* Two layers so only opacity animates: frosted glass underneath, solid on top until scrolled. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-daylight/75 backdrop-blur-md backdrop-saturate-150" />
      <div
        aria-hidden
        className={`absolute inset-0 -z-10 bg-daylight transition-opacity duration-300 ${scrolled ? "opacity-0" : "opacity-100"}`}
      />
      <div className="container-page flex h-16 items-center justify-between gap-6 md:h-[4.5rem]">
        <Logo className="text-[0.95rem] md:text-base" />

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          <ul className="flex items-center gap-7">
            {nav.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className="group relative py-1 text-base font-semibold"
                  >
                    {item.label}
                    {active ? (
                      // One indicator, shared by every link, so it slides to the new page.
                      <motion.span
                        layoutId="nav-indicator"
                        aria-hidden
                        className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-ink"
                        transition={reduce ? instant : spring}
                      />
                    ) : (
                      <span
                        aria-hidden
                        className="absolute inset-x-0 -bottom-0.5 h-0.5 origin-left scale-x-0 bg-steel transition-transform duration-200 group-hover:scale-x-100"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <ButtonLink href="/contact">Get a free quote</ButtonLink>
          </div>
        </nav>

        <div className="-mr-2 flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            className="rounded-control px-3 py-2 text-base font-semibold"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id={menuId}
            aria-label="Main"
            className="absolute inset-x-0 top-full border-b border-steel-light bg-daylight md:hidden"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: duration.fast, ease: easeOut }}
          >
            <ul className="container-page flex flex-col py-3">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(pathname, item.href) ? "page" : undefined}
                    className="type-heading block py-3 text-3xl aria-[current=page]:underline aria-[current=page]:decoration-signal aria-[current=page]:decoration-4 aria-[current=page]:underline-offset-8"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="pt-4 pb-3">
                <ButtonLink href="/contact" size="lg" className="w-full [&>span]:w-full">
                  Get a free quote
                </ButtonLink>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
