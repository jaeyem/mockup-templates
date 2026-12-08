import { ViewTransition, type ReactNode } from "react";

/**
 * Wraps a page so route changes cross-fade: the old page fades out fast, the new one
 * rises in. Put it in each page, not a layout (layouts don't remount on navigation).
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
