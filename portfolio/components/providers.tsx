"use client";

import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import { Suspense, type ReactNode } from "react";
import { Toaster } from "sonner";
import { CommandCenter } from "@/components/command-center";
import { LayoutMotion } from "@/components/motion/layout-motion";
import { ServiceWorker } from "@/components/service-worker";
import { easeOut, spring } from "@/lib/motion";

/**
 * App-wide motion defaults, toasts, the command palette and shortcuts, and the offline fallback.
 * - MotionConfig: respects the visitor's reduced-motion setting everywhere, and makes the shared ease-out and
 *   spring the defaults, so components only state a transition when they mean something different.
 * - LazyMotion with domAnimation: the small feature set, and strict, so only `m` components are used.
 *   LayoutMotion fetches the layout features (domMax) once the page is interactive.
 */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.3, ease: easeOut, layout: spring }}>
      <LazyMotion features={domAnimation} strict>
        <LayoutMotion />
        {children}
        {/* Reads the path (URL data), so it streams in after prerendering instead of blocking it. */}
        <Suspense fallback={null}>
          <CommandCenter />
        </Suspense>
        <ServiceWorker />
        <Toaster
          theme="dark"
          position="bottom-right"
          closeButton
          toastOptions={{
            classNames: {
              toast: "!rounded-card !border !border-line !bg-raised !text-fg !font-sans !text-base !shadow-xl",
              description: "!text-muted",
              actionButton: "!bg-accent !text-on-accent !rounded-full !font-medium",
              cancelButton: "!bg-surface !text-fg !rounded-full",
              closeButton: "!bg-raised !border-line !text-muted",
              success: "[&_[data-icon]]:!text-success",
              error: "[&_[data-icon]]:!text-danger",
            },
          }}
        />
      </LazyMotion>
    </MotionConfig>
  );
}
