"use client";

import { X } from "lucide-react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { AccountLink } from "@/components/site/account-link";
import { AvailabilityBadge } from "@/components/site/availability-badge";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { duration, easeOut } from "@/lib/motion";
import { isActive, navItems } from "@/lib/nav";
import { cn } from "@/lib/utils";

/** Full-screen menu for phones and tablets. Radix Dialog handles focus trapping, Escape and scroll lock. */
export function MobileMenu({
  availability,
  email,
  pathname,
}: {
  availability: string | null;
  email: string;
  /** From the header, which reads it inside Suspense. */
  pathname: string | null;
}) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);

  // Close after navigating. Adjusting state during render is React's recommended alternative to an effect here.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  const item = (i: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0 } }
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: duration.slow, ease: easeOut, delay: 0.08 + i * 0.045 },
        };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="-mr-2 rounded-full px-4 py-2 text-base font-medium transition-colors hover:bg-raised lg:hidden">
        Menu
      </Dialog.Trigger>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Content forceMount aria-describedby={undefined} asChild>
              <m.div
                className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-canvas"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : duration.base, ease: easeOut }}
              >
                <Dialog.Title className="sr-only">Menu</Dialog.Title>
                <div className="container-page flex h-[var(--header-h)] shrink-0 items-center justify-between">
                  {availability ? <AvailabilityBadge text={availability} /> : <span />}
                  <Dialog.Close className="-mr-2 inline-flex items-center gap-2 rounded-full px-4 py-2 text-base font-medium hover:bg-raised">
                    Close <X aria-hidden strokeWidth={2} className="size-4" />
                  </Dialog.Close>
                </div>
                <nav aria-label="Main" className="container-page flex flex-1 flex-col justify-center py-8">
                  <ul className="space-y-1">
                    {navItems.map((n, i) => {
                      const active = isActive(pathname, n.href);
                      return (
                        <m.li key={n.href} {...item(i)}>
                          <Link
                            href={n.href}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                              "type-display block py-1 text-[clamp(2.75rem,13vw,4.5rem)]",
                              active ? "text-accent" : "text-fg",
                            )}
                          >
                            {n.label}
                          </Link>
                        </m.li>
                      );
                    })}
                  </ul>
                </nav>
                <m.div
                  {...item(navItems.length)}
                  className="container-page flex shrink-0 flex-col gap-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
                >
                  <ButtonLink href="/contact" size="lg" className="w-full">
                    Start a project
                  </ButtonLink>
                  <AccountLink className={cn(buttonClasses({ variant: "secondary", size: "lg" }), "w-full")} />
                  {email && (
                    <a href={`mailto:${email}`} className="text-center text-muted underline-offset-4 hover:underline">
                      {email}
                    </a>
                  )}
                </m.div>
              </m.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
