import Link from "next/link";
import { markPath, markViewBox } from "@/lib/brand";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The mark: an inverted triangle cut into a V and an S. Decorative. */
export function VertexMark({ className }: { className?: string }) {
  return (
    <svg viewBox={markViewBox} className={cn("shrink-0 fill-accent", className)} aria-hidden focusable="false">
      <path d={markPath} />
    </svg>
  );
}

/** Mark and wordmark, linking home. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)} aria-label={`${site.name}, home`}>
      <VertexMark className="h-[1.2em]" />
      <span className="type-heading text-[1.35em] leading-none [word-spacing:0.1em]">{site.name}</span>
    </Link>
  );
}
