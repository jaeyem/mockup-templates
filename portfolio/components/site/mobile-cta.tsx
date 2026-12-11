"use client";

import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { duration, easeOut } from "@/lib/motion";

/** How far down before the button appears: past the hero's own buttons. */
const SHOW_AFTER_PX = 640;

/**
 * Phones and tablets: "Start a project" pinned within thumb reach once the visitor has
 * scrolled past the hero. Hidden on the contact page (Start a project), which is where it leads, and while a
 * section marked `data-hides-mobile-cta` fills the middle of the screen (the template carousel,
 * whose slides carry their own "Use this template" button).
 */
export function MobileCta() {
  // The path is URL data: read it inside Suspense so per-request renders of dynamic routes don't fail.
  return (
    <Suspense fallback={null}>
      <MobileCtaButton />
    </Suspense>
  );
}

function MobileCtaButton() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > SHOW_AFTER_PX);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = document.querySelectorAll("[data-hides-mobile-cta]");
    if (sections.length === 0) return;
    const onScreen = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) onScreen.add(e.target);
          else onScreen.delete(e.target);
        }
        setCovered(onScreen.size > 0);
      },
      { rootMargin: "-40% 0px -40% 0px" }, // the middle fifth of the screen
    );
    sections.forEach((s) => io.observe(s));
    return () => {
      io.disconnect();
      setCovered(false); // a new page starts uncovered
    };
  }, [pathname]);

  const show = visible && !covered && pathname !== "/contact";

  return (
    <AnimatePresence>
      {show && (
        <m.aside
          aria-label="Start a project"
          className="fixed inset-x-0 bottom-0 z-30 px-[var(--gutter)] pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden"
          initial={reduce ? { opacity: 0 } : { y: "120%" }}
          animate={reduce ? { opacity: 1 } : { y: 0 }}
          exit={reduce ? { opacity: 0 } : { y: "120%" }}
          transition={{ duration: duration.base, ease: easeOut }}
        >
          <ButtonLink href="/contact" size="lg" className="w-full shadow-[0_12px_40px_-8px_rgb(0_0_0/0.8)]">
            Start a project
          </ButtonLink>
        </m.aside>
      )}
    </AnimatePresence>
  );
}
