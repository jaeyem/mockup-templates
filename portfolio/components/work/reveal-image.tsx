"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { duration, easeOut } from "@/lib/motion";

/**
 * Reveals its child as it scrolls into view: the frame unclips from the bottom while the image inside
 * settles from a slight zoom. Transform and opacity only (clip-path via a scaled mask wrapper).
 */
export function RevealImage({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: duration.slow, ease: easeOut }}
    >
      <motion.div
        className="h-full"
        initial={{ scale: 1.08 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: duration.slow * 2, ease: easeOut }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
