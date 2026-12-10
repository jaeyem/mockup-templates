import { ArrowUpRight } from "lucide-react";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { previewTarget } from "@/lib/previews";
import { cn } from "@/lib/utils";

type Props = {
  template: { slug: string; name: string; livePreviewUrl: string };
  label?: string;
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "lg";
  className?: string;
};

/**
 * "Live preview" for a template, as a real link: it works with middle-click, ctrl/cmd-click, the keyboard and touch.
 * - A demo page in this app: /preview/<slug>, in the same tab.
 * - A template hosted elsewhere: that address, in a new tab.
 * - No demo page yet: a disabled button reading "Preview coming soon", with a tooltip.
 */
export function LivePreviewLink({ template, label = "Live preview", variant = "secondary", size, className }: Props) {
  const target = previewTarget(template);

  if (target.kind === "internal") {
    return (
      <ButtonLink href={target.href} variant={variant} size={size} className={className}>
        {label}
      </ButtonLink>
    );
  }

  if (target.kind === "external") {
    return (
      <a
        href={target.href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(buttonClasses({ variant, size }), className)}
      >
        {label}
        <ArrowUpRight aria-hidden strokeWidth={2} className="size-4" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }

  // Focusable (so keyboard users get the explanation too) but does nothing.
  return (
    <span className={cn("group/soon relative inline-flex", className)}>
      <button
        type="button"
        aria-disabled="true"
        className={cn(buttonClasses({ variant, size }), "w-full cursor-not-allowed opacity-50 active:scale-100")}
      >
        Preview coming soon
        <span className="sr-only">. We&apos;re still finishing the demo page for {template.name}.</span>
      </button>
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-[calc(100%+0.5rem)] left-1/2 z-20 w-max max-w-60 -translate-x-1/2 rounded-field border border-line bg-raised px-3 py-2 text-sm text-fg opacity-0 shadow-lg transition-opacity duration-150 group-focus-within/soon:opacity-100 group-hover/soon:opacity-100"
      >
        We&apos;re still finishing the demo page for this template.
      </span>
    </span>
  );
}
