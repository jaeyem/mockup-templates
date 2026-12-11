"use client";

import { m, useScroll, useTransform } from "motion/react";
import { usePrefersReducedMotion } from "@/components/motion/use-prefers-reduced-motion";
import { useRef, type ReactNode } from "react";

/**
 * Moves its content against the scroll while its section leaves the top of the screen: `speed` 0.25
 * means it travels a quarter as far as the page, so it seems to sit further back. Also fades toward
 * `fadeTo` on the way out. Still with reduced motion.
 */
export function Parallax({
  children,
  speed = 0.25,
  fadeTo = 1,
  className,
}: {
  children: ReactNode;
  speed?: number;
  fadeTo?: number;
  className?: string;
}) {
  const reduce = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, (p) => `${p * speed * 100}%`);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, fadeTo]);
  return (
    <div ref={ref} className={className}>
      <m.div style={reduce ? undefined : { y, opacity }}>{children}</m.div>
    </div>
  );
}
