"use client";

import { m } from "motion/react";
import type { ReactNode } from "react";
import { reveals, staggerChildren, type RevealKind } from "@/lib/motion";

type As = "div" | "li" | "p" | "span" | "ul";

/**
 * Reveals its content once, as it scrolls into view. `kind` picks how it arrives (see `reveals` in
 * lib/motion.ts). With reduced motion, MotionConfig (components/providers.tsx) skips the movement and
 * keeps the fade. `mask` needs a clipping parent: use <RevealLine> for that.
 */
export function Reveal({
  kind = "rise",
  as = "div",
  delay = 0,
  amount = 0.3,
  className,
  children,
}: {
  kind?: RevealKind;
  as?: As;
  delay?: number;
  amount?: number;
  className?: string;
  children: ReactNode;
}) {
  const Tag = m[as];
  return (
    <Tag
      className={className}
      variants={reveals[kind]}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount }}
      transition={delay ? { delay } : undefined}
    >
      {children}
    </Tag>
  );
}

/** A line of text that rises out of its own box. Clipped top and bottom only, so nothing is cut at the sides. */
export function RevealLine({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className="block overflow-x-visible overflow-y-clip pb-[0.08em]">
      <m.span className={className ?? "block"} variants={reveals.mask}>
        {children}
      </m.span>
    </span>
  );
}

/** Starts the reveals of the RevealLines and RevealItems inside it one after another, once it's in view. */
export function RevealGroup({
  as = "div",
  gap = 0.08,
  delay = 0,
  amount = 0.3,
  className,
  children,
}: {
  as?: As;
  gap?: number;
  delay?: number;
  amount?: number;
  className?: string;
  children: ReactNode;
}) {
  const Tag = m[as];
  return (
    <Tag
      className={className}
      variants={staggerChildren(gap, delay)}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount }}
    >
      {children}
    </Tag>
  );
}

/** A child of RevealGroup that arrives in its turn. */
export function RevealItem({
  kind = "rise",
  as = "div",
  className,
  children,
}: {
  kind?: Exclude<RevealKind, "mask">;
  as?: As;
  className?: string;
  children: ReactNode;
}) {
  const Tag = m[as];
  return (
    <Tag className={className} variants={reveals[kind]}>
      {children}
    </Tag>
  );
}
