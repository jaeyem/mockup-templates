"use client";

import { useState, useTransition } from "react";
import type { ActionResult } from "@/lib/actions/result";

/** Two-step delete: the first click asks, the second deletes. */
export function DeleteButton({ label, action }: { label: string; action: () => Promise<ActionResult> }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-control px-3 py-2 text-base font-semibold text-danger hover:bg-paper"
      >
        {label}
      </button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Confirm delete">
      <span className="text-base">This can&apos;t be undone.</span>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const result = await action();
            if (!result.ok) setError(result.message);
          })
        }
        className="rounded-control bg-danger px-3 py-2 text-base font-semibold text-paper transition-transform active:scale-95 disabled:opacity-60"
      >
        {pending ? "Deleting…" : "Yes, delete"}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="rounded-control px-3 py-2 text-base font-semibold"
      >
        Keep it
      </button>
      {error && (
        <p role="alert" className="w-full text-sm font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
