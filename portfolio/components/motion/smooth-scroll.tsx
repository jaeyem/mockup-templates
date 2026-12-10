"use client";

import { gsap } from "gsap";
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

/**
 * GSAP's ticker drives Lenis, so the scroll position, ScrollTrigger and every GSAP tween advance on
 * the same frame. ScrollTrigger itself is only loaded by components that pin (they subscribe to
 * Lenis' scroll event there), which keeps it out of pages that don't need it.
 */
function GsapDrivesLenis() {
  const lenis = useLenis();
  useEffect(() => {
    if (!lenis) return;
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(tick);
  }, [lenis]);
  return null;
}

/** Lenis smooth scrolling, switched off entirely when the visitor prefers reduced motion. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;
  return (
    <ReactLenis root options={{ lerp: 0.12, wheelMultiplier: 1, anchors: true, autoRaf: false }}>
      <GsapDrivesLenis />
      {/* Reads the path (URL data), so it gets its own Suspense boundary. */}
      <Suspense fallback={null}>
        <ResetOnNavigate />
      </Suspense>
      {children}
    </ReactLenis>
  );
}
