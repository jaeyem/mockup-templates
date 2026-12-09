"use client";

import { useLenis } from "lenis/react";

/** Scrolls smoothly to the top, then moves focus to the skip link so keyboard users start over too. */
export function BackToTop() {
  const lenis = useLenis();
  return (
    <a
      href="#top"
      className="hover:text-fg"
      onClick={(e) => {
        e.preventDefault();
        if (lenis) lenis.scrollTo(0);
        else window.scrollTo({ top: 0, behavior: "smooth" });
        document.getElementById("top")?.focus({ preventScroll: true });
      }}
    >
      Back to top
    </a>
  );
}
