import type { Transition } from "motion/react";

/** Shared motion tokens. The CSS side lives in globals.css (--ease-out-quick, --ease-roll). */
export const duration = { fast: 0.15, base: 0.25, slow: 0.5 } as const;

/** Quick start, soft landing. The same curve as --ease-out-quick. */
export const easeOut = [0.22, 1, 0.36, 1] as const;

/** Layout moves: filter grids, the nav indicator, toggles. Settles without bouncing. */
export const spring = { type: "spring", stiffness: 380, damping: 36 } as const satisfies Transition;

/** Use in place of a transition when the visitor asks for reduced motion. */
export const instant = { duration: 0 } as const satisfies Transition;
