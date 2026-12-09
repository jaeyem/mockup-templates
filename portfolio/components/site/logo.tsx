import Link from "next/link";
import { site } from "@/lib/site";

/**
 * The vertex mark: a livery stripe that runs flat, then bends upward at a sharp point.
 * Decorative; the wordmark next to it carries the name.
 */
export function VertexMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 24" className={`shrink-0 fill-signal ${className}`} aria-hidden focusable="false">
      <path d="M0 24h26L40 0h-9l-9.33 16H4.67z" />
    </svg>
  );
}

/** Mark and wordmark, linking home. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 ${className}`} aria-label={`${site.name}, home`}>
      <VertexMark className="h-[1.1em]" />
      <span className="type-display text-[1.6em] leading-none">{site.name}</span>
    </Link>
  );
}
