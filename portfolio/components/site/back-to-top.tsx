"use client";

import { ArrowUp } from "lucide-react";
import { useLenis } from "lenis/react";
import { cn } from "@/lib/utils";

/** Scrolls smoothly to the top, then moves focus to the skip link so keyboard users start over too. */
export function BackToTop({ className }: { className?: string }) {
  const lenis = useLenis();
  return (
    <a
      href="#top"
      className={cn("inline-flex min-h-11 items-center gap-1.5 transition-colors hover:text-fg", className)}
      onClick={(e) => {
        e.preventDefault();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (lenis) lenis.scrollTo(0, { immediate: reduce });
        else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        document.getElementById("top")?.focus({ preventScroll: true });
      }}
    >
      Back to top
      <ArrowUp aria-hidden strokeWidth={2} className="size-4" />
    </a>
  );
}
