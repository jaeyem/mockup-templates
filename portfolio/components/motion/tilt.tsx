"use client";

import { m, useMotionValue, useSpring, useTransform } from "motion/react";
import type { PointerEvent, ReactNode } from "react";
import { usePrefersReducedMotion } from "@/components/motion/use-prefers-reduced-motion";
import { follow } from "@/lib/motion";

/**
 * Tilts its content a few degrees toward the pointer, as if the card were pressed at that spot, and
 * levels out when the pointer leaves. Mouse and pen only; still with reduced motion.
 */
export function Tilt({ children, max = 3, className }: { children: ReactNode; max?: number; className?: string }) {
  const reduce = usePrefersReducedMotion();
  // Pointer position over the card, -0.5 .. 0.5 on each axis.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(
    useTransform(px, (v) => v * max * 2),
    follow,
  );
  const rotateX = useSpring(
    useTransform(py, (v) => v * -max * 2),
    follow,
  );

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <div className={className} style={{ perspective: 1400 }} onPointerMove={move} onPointerLeave={reset}>
      <m.div className="h-full" style={{ rotateX, rotateY }}>
        {children}
      </m.div>
    </div>
  );
}
