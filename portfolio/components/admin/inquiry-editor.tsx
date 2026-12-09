"use client";

import { useEffect, useState, useTransition } from "react";
import { markInquiryRead, updateInquiry } from "@/lib/actions/inquiries";
import type { InquiryStatus } from "@/lib/db/schema";
import { Button } from "@/components/ui/button";
import { adminInput, statusLabels } from "./ui";

const statuses: InquiryStatus[] = ["new", "contacted", "won", "lost"];

export function InquiryEditor({
  id,
  status,
  notes,
  isRead,
}: {
  id: number;
  status: InquiryStatus;
  notes: string;
  isRead: boolean;
}) {
  const [value, setValue] = useState({ status, notes, isRead });
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  // Opening an inquiry marks it read.
  useEffect(() => {
    if (!isRead) void markInquiryRead(id);
  }, [id, isRead]);

  const save = () =>
    start(async () => {
      const result = await updateInquiry({ id, ...value, isRead: true });
      setMessage(result.ok ? { ok: true, text: "Saved" } : { ok: false, text: result.message });
    });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="space-y-5"
    >
      <fieldset>
        <legend className="text-base font-semibold">Status</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {statuses.map((s) => (
            <label key={s} className="cursor-pointer">
              <input
                type="radio"
                name="status"
                value={s}
                checked={value.status === s}
                onChange={() => setValue((v) => ({ ...v, status: s }))}
                className="peer sr-only"
              />
              <span className="block rounded-full border-2 border-line-strong px-3 py-1 text-base font-semibold transition-transform peer-checked:border-fg peer-checked:bg-fg peer-checked:text-canvas peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent active:scale-95">
                {statusLabels[s]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="notes" className="block text-base font-semibold">
          Notes
        </label>
        <p id="notes-hint" className="text-sm text-muted">
          Only you can see these.
        </p>
        <textarea
          id="notes"
          aria-describedby="notes-hint"
          rows={6}
          value={value.notes}
          onChange={(e) => setValue((v) => ({ ...v, notes: e.target.value }))}
          className={`${adminInput} mt-1.5`}
        />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </Button>
        <button
          type="button"
          className="text-base font-semibold text-muted hover:text-fg"
          onClick={() =>
            start(async () => {
              const result = await updateInquiry({ id, ...value, isRead: false });
              setMessage(result.ok ? { ok: true, text: "Marked as unread" } : { ok: false, text: result.message });
            })
          }
        >
          Mark as unread
        </button>
        <p role="status" className={`text-base font-semibold ${message?.ok ? "text-success" : "text-danger"}`}>
          {message?.text}
        </p>
      </div>
    </form>
  );
}
