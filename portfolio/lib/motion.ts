import type { Transition } from "motion/react";

/** Shared motion tokens (seconds). The CSS side is --ease-out in globals.css. */
export const duration = { fast: 0.15, base: 0.3, slow: 0.6 } as const;

/** Quick start, long soft landing. Same curve as --ease-out. */
export const easeOut = [0.22, 1, 0.36, 1] as const;

/** Layout moves: filters, indicators, toggles. Settles without bouncing. */
export const spring = { type: "spring", stiffness: 260, damping: 30 } as const satisfies Transition;

/** Use in place of a transition when the visitor asks for reduced motion. */
export const instant = { duration: 0 } as const satisfies Transition;
