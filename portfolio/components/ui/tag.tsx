import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A small, quiet pill for categories, platforms and features. */
export function Tag({ children, count, className }: { children: ReactNode; count?: number; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-sm whitespace-nowrap text-fg",
        className,
      )}
    >
      {children}
      {count != null && <span className="nums text-muted">{count}</span>}
    </span>
  );
}
