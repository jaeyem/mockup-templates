"use client";

import { m } from "motion/react";
import type { ReactNode } from "react";
import { duration, easeOut } from "@/lib/motion";

/**
 * Reveals its child as it scrolls into view: the frame rises into place while the image inside
 * settles from a slight zoom. Transform and opacity only. With reduced motion, MotionConfig skips the
 * movement and keeps the fade.
 */
export function RevealImage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: duration.slow, ease: easeOut }}
    >
      <m.div
        className="h-full"
        initial={{ scale: 1.08 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: duration.slow * 2, ease: easeOut }}
      >
        {children}
      </m.div>
    </m.div>
  );
}
