import Link from "next/link";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The vertex mark: a stripe that runs flat, then bends upward at a sharp point. Decorative. */
export function VertexMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 24" className={cn("shrink-0 fill-accent", className)} aria-hidden focusable="false">
      <path d="M0 24h26L40 0h-9l-9.33 16H4.67z" />
    </svg>
  );
}

/** Mark and wordmark, linking home. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)} aria-label={`${site.name}, home`}>
      <VertexMark className="h-[0.85em]" />
      <span className="type-heading text-[1.35em] leading-none">{site.name}</span>
    </Link>
  );
}
