import { cn } from "@/lib/utils";

/** The "open" sign: a pill with a softly pulsing green dot. Hidden when availability is off in admin. */
export function AvailabilityBadge({ text, className }: { text: string; className?: string }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm whitespace-nowrap",
        className,
      )}
    >
      <span aria-hidden className="relative grid size-2 place-items-center">
        <span className="absolute size-2 animate-pulse-dot rounded-full bg-success" />
        <span className="size-2 rounded-full bg-success" />
      </span>
      {text}
    </p>
  );
}
