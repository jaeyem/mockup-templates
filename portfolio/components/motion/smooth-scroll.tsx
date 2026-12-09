"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";

function ResetOnNavigate() {
  const pathname = usePathname();
  const lenis = useLenis();
  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true, force: true });
  }, [pathname, lenis]);
  return null;
}

/** Lenis smooth scrolling, switched off entirely when the visitor prefers reduced motion. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;
  return (
    <ReactLenis root options={{ lerp: 0.12, wheelMultiplier: 1, anchors: true }}>
      {/* Reads the path (URL data), so it gets its own Suspense boundary. */}
      <Suspense fallback={null}>
        <ResetOnNavigate />
      </Suspense>
      {children}
    </ReactLenis>
  );
}
