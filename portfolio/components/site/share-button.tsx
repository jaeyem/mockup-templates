"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

/**
 * Shares the current page. On phones (and anywhere the browser offers it) it opens the system share
 * sheet; elsewhere it copies the link and says so.
 */
export function ShareButton({ title, text, className }: { title: string; text?: string; className?: string }) {
  async function share() {
    const url = window.location.href.split("#")[0];
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch {
        // Closing the share sheet counts as an error; nothing to report.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied", { description: "Paste it anywhere to share this page." });
    } catch {
      toast.error("Couldn't copy the link. Copy it from the address bar instead.");
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className={cn(
        "inline-flex h-11 items-center gap-2 rounded-full border border-line px-4 text-base text-muted transition-colors hover:border-line-strong hover:text-fg",
        className,
      )}
    >
      <Share2 aria-hidden strokeWidth={1.75} className="size-4" />
      Share
    </button>
  );
}
