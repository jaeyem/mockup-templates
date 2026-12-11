"use client";

import { m, useInView } from "motion/react";
import { usePrefersReducedMotion } from "@/components/motion/use-prefers-reduced-motion";
import { useRef } from "react";

/**
 * A bright arc that travels round the edge of its parent, over a steady accent border. The parent
 * needs `relative`, rounded corners, 1px of padding, and a solid inner surface over the middle: the
 * arc shows only in that 1px ring. The arc is a large conic gradient spun with transform, so nothing
 * repaints. It only spins while on screen; with reduced motion it isn't drawn and the border stays still.
 */
export function MovingBorder({ seconds = 7 }: { seconds?: number }) {
  const reduce = usePrefersReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  return (
    <span
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] bg-[color-mix(in_oklab,var(--color-accent)_55%,var(--color-line))]"
    >
      {!reduce && (
        <m.span
          className="absolute top-1/2 left-1/2 aspect-square w-[300%] -translate-x-1/2 -translate-y-1/2 bg-[conic-gradient(from_0deg,transparent_0deg,transparent_230deg,var(--color-accent)_320deg,#fff_352deg,transparent_360deg)]"
          animate={inView ? { rotate: 360 } : undefined}
          transition={{ duration: seconds, ease: "linear", repeat: Infinity }}
        />
      )}
    </span>
  );
}
