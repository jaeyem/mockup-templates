import type { Transition, Variants } from "motion/react";

/** Shared motion tokens (seconds). The CSS side is --ease-out in globals.css. */
export const duration = { fast: 0.15, base: 0.3, slow: 0.6 } as const;

/** Quick start, long soft landing. Same curve as --ease-out. */
export const easeOut = [0.22, 1, 0.36, 1] as const;

/** Layout moves: filters, indicators, toggles. Settles without bouncing. */
export const spring = { type: "spring", stiffness: 260, damping: 30 } as const satisfies Transition;

/** Pointer-following moves (magnetic buttons, tilting cards): light and quick to settle. */
export const follow = { stiffness: 320, damping: 26, mass: 0.6 } as const;

/** Use in place of a transition when the visitor asks for reduced motion. */
export const instant = { duration: 0 } as const satisfies Transition;

/**
 * Section reveals, as variants with "hidden" and "shown" states. Each moves differently, so sections
 * don't all arrive the same way. Transform and opacity only, and every kind fades: with reduced motion,
 * MotionConfig skips the transforms and the fade is what's left.
 * - rise: up from a little below
 * - mask: a line of text rising out of its own box (the parent clips it)
 * - settle: scales down into place from slightly large
 */
export const reveals = {
  rise: {
    hidden: { opacity: 0, y: 28 },
    shown: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: easeOut } },
  },
  mask: {
    hidden: { y: "105%", opacity: 0 },
    shown: { y: "0%", opacity: 1, transition: { duration: 0.9, ease: easeOut } },
  },
  settle: {
    hidden: { opacity: 0, scale: 1.04 },
    shown: { opacity: 1, scale: 1, transition: { duration: duration.slow * 1.5, ease: easeOut } },
  },
} as const satisfies Record<string, Variants>;

export type RevealKind = keyof typeof reveals;

/** A plain fade, for motion that isn't a transform (clip-path, say) when the visitor asks for reduced motion. */
export const fadeOnly = {
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: { duration: duration.base } },
} as const satisfies Variants;

/** A parent that starts its children's reveals one after another. */
export const staggerChildren = (gap = 0.06, delay = 0) =>
  ({ hidden: {}, shown: { transition: { staggerChildren: gap, delayChildren: delay } } }) satisfies Variants;
