"use client";

import { m, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { easeOut } from "@/lib/motion";

/**
 * The one card all auth pages share. Moving between sign-in, sign-up and reset, the card stays put and eases
 * to its new height while the new fields fade in.
 */
export function AuthCard({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">("auto");

  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setHeight(el.offsetHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <m.div
      className="w-full max-w-[26rem] overflow-hidden"
      initial={false}
      animate={{ height }}
      transition={reduce ? { duration: 0 } : { duration: 0.4, ease: easeOut }}
    >
      {/* The fields fade in from app/(auth)/template.tsx, which remounts per page. */}
      <div ref={inner}>{children}</div>
    </m.div>
  );
}

/** The heading and one line under it, at the top of each auth page. */
export function AuthHeading({ title, level = 1, children }: { title: string; level?: 1 | 2; children?: ReactNode }) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div className="mb-8">
      <Heading className="type-heading text-[clamp(2.25rem,1.6rem+2vw,3rem)]">{title}</Heading>
      {children && <p className="mt-3 text-base text-muted">{children}</p>}
    </div>
  );
}
