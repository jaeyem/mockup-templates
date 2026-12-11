"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { inputClass } from "@/components/auth/fields";
import { submitRevision } from "@/lib/actions/workspace";
import type { Attachment, RequestStatus } from "@/lib/db/schema";
import { useUnsavedChanges } from "@/lib/hooks/use-unsaved-changes";
import type { StorageInfo } from "@/lib/upload-client";
import { AttachButton, AttachmentChips, useAttachments } from "./attachment-picker";
import { RelativeTime } from "./relative-time";
import { Panel, Pill } from "./ui";

type Revision = {
  id: number;
  description: string;
  status: RequestStatus;
  screenshots: Attachment[];
  createdAt: string;
};

export const requestStatusLabel: Record<RequestStatus, string> = {
  open: "Open",
  in_progress: "In progress",
  done: "Done",
};
const tone = { open: "accent", in_progress: "fg", done: "success" } as const;

/** Feedback and revision requests: what's been asked, where each stands, and the form for the next round. */
export function RevisionSection({
  projectId,
  clientId,
  rounds,
  used,
  revisions,
  storage,
}: {
  projectId: number;
  clientId: string;
  rounds: number;
  used: number;
  revisions: Revision[];
  storage: StorageInfo;
}) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const shots = useAttachments({ storage, clientId, projectId });
  const left = Math.max(0, rounds - used);
  useUnsavedChanges(text.trim().length > 0, "Your revision request isn't sent yet. Leave anyway?");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await submitRevision({ projectId, description: text, screenshotIds: shots.ids });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setText("");
      shots.clear();
      toast.success("Revision request sent", {
        description: "We'll reply in your messages, usually within a working day.",
      });
      router.refresh();
    });
  }

  return (
    <Panel
      id="feedback"
      title="Feedback and revisions"
      action={
        <span className="nums text-sm text-muted">
          {used} of {rounds} round{rounds === 1 ? "" : "s"} used
        </span>
      }
    >
      {revisions.length > 0 && (
        <ul className="mb-6 divide-y divide-line">
          {revisions.map((r, i) => (
            <li key={r.id} className="py-4 first:pt-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-muted">
                  Round {revisions.length - i}, sent <RelativeTime date={r.createdAt} />
                </p>
                <Pill tone={tone[r.status]}>{requestStatusLabel[r.status]}</Pill>
              </div>
              <p className="mt-2 text-base whitespace-pre-wrap">{r.description}</p>
              {r.screenshots.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {r.screenshots.map((s) => (
                    <li key={s.fileId}>
                      <a
                        href={`/api/files/${s.fileId}`}
                        target="_blank"
                        rel="noreferrer"
                        className="block overflow-hidden rounded-field border border-line"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- private files, served with a session check */}
                        <img
                          src={`/api/files/${s.fileId}`}
                          alt={s.name}
                          className="h-20 w-28 object-cover"
                          loading="lazy"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}

      {left === 0 ? (
        <p className="text-base text-muted">
          You&apos;ve used all the revision rounds in your package. Need more changes? Message us and we&apos;ll quote
          them.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="revision-text" className="mb-2 block text-base font-medium">
              What would you like changed?
            </label>
            <textarea
              id="revision-text"
              rows={5}
              maxLength={5000}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="For each change: which page, what to change, and how."
              aria-invalid={error ? true : undefined}
              aria-describedby="revision-help"
              className={`${inputClass} resize-y`}
            />
            <p id="revision-help" className={`mt-2 text-sm ${error ? "text-danger" : "text-muted"}`}>
              {error ??
                `${left} round${left === 1 ? "" : "s"} left. Each request uses one, so put everything for this round in it.`}
            </p>
          </div>
          <AttachmentChips items={shots.items} onRemove={shots.remove} />
          <div className="flex flex-wrap items-center gap-3">
            <AttachButton onFiles={shots.add} label="Add screenshots" imagesOnly />
            <button
              type="submit"
              disabled={pending || shots.busy || text.trim().length < 10}
              className="inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-medium text-on-accent transition-colors hover:bg-accent-hover disabled:opacity-50"
            >
              {pending ? "Sending…" : "Send revision request"}
            </button>
          </div>
        </form>
      )}
    </Panel>
  );
}
