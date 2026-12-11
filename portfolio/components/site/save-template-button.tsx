"use client";

import { Heart } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import {
  rememberPendingSave,
  savedSnapshot,
  serverSavedSnapshot,
  subscribeSaved,
  toggleSaved,
} from "@/lib/saved-store";
import { cn } from "@/lib/utils";

/**
 * The heart on a template. Signed in: saves to the dashboard straight away (and back, with Undo). Signed out:
 * asks them to sign in, then saves it when they return.
 */
export function SaveTemplateButton({
  templateId,
  name,
  className,
}: {
  templateId: number;
  name: string;
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const store = useSyncExternalStore(subscribeSaved, savedSnapshot, serverSavedSnapshot);
  const saved = store.ids.has(templateId);

  async function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!store.ready) return;
    if (!store.signedIn) {
      rememberPendingSave(templateId);
      toast("Sign in to save templates", {
        description: `${name} will be saved to your dashboard after you sign in.`,
        action: { label: "Sign in", onClick: () => router.push(`/login?next=${encodeURIComponent(pathname)}`) },
      });
      return;
    }
    const next = !saved;
    const ok = await toggleSaved(templateId, next);
    if (!ok) return toast.error("That didn't save. Try again.");
    if (next)
      toast.success(`Saved ${name}`, {
        action: { label: "View saved", onClick: () => router.push("/dashboard/saved") },
      });
    else toast(`Removed ${name}`, { action: { label: "Undo", onClick: () => void toggleSaved(templateId, true) } });
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from saved templates` : `Save ${name}`}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full border border-line bg-canvas/70 backdrop-blur transition-colors hover:border-line-strong",
        saved ? "text-accent" : "text-muted hover:text-fg",
        className,
      )}
    >
      <m.span
        key={saved ? "on" : "off"}
        initial={reduce ? false : { scale: saved ? 0.6 : 1 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 18 }}
        className="grid place-items-center"
      >
        <Heart aria-hidden strokeWidth={1.75} className={cn("size-[1.1rem]", saved && "fill-current")} />
      </m.span>
    </button>
  );
}
