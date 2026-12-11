"use client";

import { m } from "motion/react";
import { useEffect } from "react";
import { easeOut } from "@/lib/motion";

/** False until the first auth page has mounted, so that page shows at once and only later moves fade. */
let moved = false;

/**
 * Remounts on every move between the auth pages, so the new fields fade up inside the card while it eases
 * to its new height (AuthCard). Under reduced motion, MotionConfig keeps the fade and drops the movement.
 */
export default function AuthTemplate({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    moved = true;
  }, []);

  return (
    <m.div
      initial={moved ? { opacity: 0, y: 10 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: easeOut }}
    >
      {children}
    </m.div>
  );
}
