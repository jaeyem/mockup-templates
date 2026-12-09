"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { duration, easeOut } from "@/lib/motion";

/** How far down the page before the bar appears: past the hero's own quote button. */
const SHOW_AFTER_PX = 560;

/**
 * Phones only: a "Get a free quote" button pinned within thumb reach once the visitor
 * has scrolled past the hero. Hidden on the contact page, where the form already is.
 */
export function MobileQuoteBar() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > SHOW_AFTER_PX);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const show = visible && pathname !== "/contact";

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-x-0 bottom-0 z-30 border-t border-steel-light bg-daylight/90 px-[var(--page-gutter)] pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
          initial={reduce ? { opacity: 0 } : { y: "100%" }}
          animate={reduce ? { opacity: 1 } : { y: 0 }}
          exit={reduce ? { opacity: 0 } : { y: "100%" }}
          transition={{ duration: duration.base, ease: easeOut }}
        >
          <ButtonLink href="/contact" size="lg" className="w-full [&>span]:w-full">
            Get a free quote
          </ButtonLink>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
