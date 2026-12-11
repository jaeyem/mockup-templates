"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { cancelFrame, frame, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";

function ResetOnNavigate() {
  const pathname = usePathname();
  const lenis = useLenis();
  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true, force: true });
  }, [pathname, lenis]);
  return null;
}

/**
 * Motion's frame loop drives Lenis, so the page moves in the same frame step that Motion reads it in,
 * ahead of the render step: scroll-linked values (useScroll) never lag a frame behind the page.
 */
function MotionDrivesLenis() {
  const lenis = useLenis();
  useEffect(() => {
    if (!lenis) return;
    const tick = ({ timestamp }: { timestamp: number }) => lenis.raf(timestamp);
    frame.update(tick, true);
    return () => cancelFrame(tick);
  }, [lenis]);
  return null;
}

/**
 * Lenis smooth scrolling, switched off entirely when the visitor prefers reduced motion. The server
 * can't know that preference, so both branches render the same nodes (Lenis' root provider adds none):
 * otherwise hydration would find the Suspense boundary missing.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const content = (
    <>
      <MotionDrivesLenis />
      {/* Reads the path (URL data), so it gets its own Suspense boundary. */}
      <Suspense fallback={null}>
        <ResetOnNavigate />
      </Suspense>
      {children}
    </>
  );
  if (reduce) return content;
  return (
    <ReactLenis root options={{ lerp: 0.12, wheelMultiplier: 1, anchors: true, autoRaf: false }}>
      {content}
    </ReactLenis>
  );
}
