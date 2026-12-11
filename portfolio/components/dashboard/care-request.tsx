"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { inputClass } from "@/components/auth/fields";
import { requestCareChange } from "@/lib/actions/workspace";
import { useUnsavedChanges } from "@/lib/hooks/use-unsaved-changes";

export function CareRequestForm() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  useUnsavedChanges(text.trim().length > 0, "Your request isn't sent yet. Leave anyway?");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await requestCareChange({ description: text });
      if (!result.ok) return setError(result.message);
      setText("");
      toast.success("Request sent", { description: "We'll confirm in your messages, usually within a working day." });
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <label htmlFor="care-text" className="block text-base font-medium">
        What would you like changed?
      </label>
      <textarea
        id="care-text"
        rows={4}
        maxLength={5000}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="New opening hours, a price update, a photo swap…"
        aria-invalid={error ? true : undefined}
        aria-describedby="care-help"
        className={`${inputClass} resize-y`}
      />
      <p id="care-help" className={`text-sm ${error ? "text-danger" : "text-muted"}`}>
        {error ?? "Small content changes are included. Bigger ones, we'll quote first."}
      </p>
      <button
        type="submit"
        disabled={pending || text.trim().length < 10}
        className="inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-medium text-on-accent hover:bg-accent-hover disabled:opacity-50"
      >
        {pending ? "Sending…" : "Request a change"}
      </button>
    </form>
  );
}
