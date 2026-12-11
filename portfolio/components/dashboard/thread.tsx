"use client";

import { FileText, Search, SendHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useOptimistic,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { toast } from "sonner";
import { inputClass } from "@/components/auth/fields";
import type { Result, SentMessage } from "@/lib/actions/workspace";
import type { Attachment } from "@/lib/db/schema";
import { formatBytes } from "@/lib/file-types";
import { useUnsavedChanges } from "@/lib/hooks/use-unsaved-changes";
import type { StorageInfo } from "@/lib/upload-client";
import { cn } from "@/lib/utils";
import { AttachButton, AttachmentChips, useAttachments, type UploadHandlers } from "./attachment-picker";
import { RelativeTime } from "./relative-time";

export type ThreadMessage = {
  id: number;
  body: string;
  fromTeam: boolean;
  senderName: string;
  attachments: Attachment[];
  readAt: string | null;
  createdAt: string;
  pending?: boolean;
};

const isImage = (t: string) => /^image\/(png|jpeg|webp|avif|gif)$/.test(t);

/**
 * One project's conversation. Messages appear the moment they're sent (optimistic) and settle when the server
 * confirms. "Seen" shows under your latest message once the other side has opened the thread.
 */
export function Thread({
  projectId,
  clientId,
  viewer,
  initial,
  storage,
  send,
  onOpen,
  uploadHandlers,
}: {
  projectId: number;
  clientId: string;
  viewer: "client" | "team";
  initial: ThreadMessage[];
  storage: StorageInfo;
  send: (input: { projectId: number; body: string; attachmentIds: number[] }) => Promise<Result<SentMessage>>;
  /** Marks the other side's messages read when the thread opens. */
  onOpen: (projectId: number) => Promise<unknown>;
  /** The team passes admin-checked upload actions; clients use the defaults. */
  uploadHandlers?: UploadHandlers;
}) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [dragging, setDragging] = useState(false);
  const [query, setQuery] = useState("");
  const [, startTransition] = useTransition();
  const [messages, addOptimistic] = useOptimistic(initial, (state, msg: ThreadMessage) => [...state, msg]);
  const files = useAttachments({ storage, clientId, projectId, handlers: uploadHandlers });
  const bottom = useRef<HTMLDivElement>(null);
  const mine = (msg: ThreadMessage) => (viewer === "team" ? msg.fromTeam : !msg.fromTeam);
  useUnsavedChanges(text.trim().length > 0, "Your message isn't sent yet. Leave anyway?");

  useEffect(() => {
    void onOpen(projectId).then(() => router.refresh());
    // Once per thread.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  useEffect(() => {
    if (!query) bottom.current?.scrollIntoView({ block: "end" });
  }, [messages.length, query]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? messages.filter(
          (m) => m.body.toLowerCase().includes(q) || m.attachments.some((a) => a.name.toLowerCase().includes(q)),
        )
      : messages;
  }, [messages, query]);
  const lastMine = [...messages].reverse().find(mine);

  function submit(e?: FormEvent) {
    e?.preventDefault();
    const body = text.trim();
    if ((!body && !files.ids.length) || files.busy) return;
    const attachments = files.files.map((f) => ({
      fileId: f.id,
      name: f.name,
      contentType: f.contentType,
      size: f.size,
    }));
    const ids = files.ids;
    setText("");
    files.clear();
    startTransition(async () => {
      addOptimistic({
        id: -Date.now(),
        body,
        fromTeam: viewer === "team",
        senderName: "You",
        attachments,
        readAt: null,
        createdAt: new Date().toISOString(),
        pending: true,
      });
      const result = await send({ projectId, body, attachmentIds: ids });
      if (!result.ok) {
        toast.error(result.message);
        setText(body);
        return;
      }
      toast.success("Message sent");
      router.refresh();
    });
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <div className="flex min-h-[60dvh] flex-col rounded-card border border-line bg-surface">
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search this conversation"
            aria-label="Search this conversation"
            className={`${inputClass} h-9 py-0 pl-9 text-sm`}
          />
        </div>
        {query && (
          <span className="nums text-sm text-muted" aria-live="polite">
            {shown.length} match{shown.length === 1 ? "" : "es"}
          </span>
        )}
      </div>

      <ol className="flex-1 space-y-4 overflow-y-auto px-4 py-5" aria-label="Messages">
        {shown.length === 0 && (
          <li className="py-12 text-center text-base text-muted">
            {query
              ? "No messages match that search."
              : viewer === "client"
                ? "No messages yet. Ask us anything about your project; we usually reply within a working day."
                : "No messages yet."}
          </li>
        )}
        {shown.map((msg) => {
          const own = mine(msg);
          return (
            <li key={msg.id} className={cn("flex flex-col", own ? "items-end" : "items-start")}>
              <div
                className={cn(
                  "max-w-[min(36rem,88%)] rounded-card px-4 py-2.5",
                  own ? "rounded-br-md bg-accent/15" : "rounded-bl-md bg-raised",
                  msg.pending && "opacity-70",
                )}
              >
                {!own && <p className="mb-0.5 text-sm font-medium">{msg.senderName}</p>}
                {msg.body && <p className="text-base [overflow-wrap:anywhere] whitespace-pre-wrap">{msg.body}</p>}
                {msg.attachments.length > 0 && (
                  <ul className={cn("flex flex-wrap gap-2", msg.body && "mt-2")}>
                    {msg.attachments.map((a) => (
                      <li key={a.fileId}>
                        <a
                          href={`/api/files/${a.fileId}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 overflow-hidden rounded-field border border-line bg-canvas/40 text-sm hover:border-line-strong"
                        >
                          {isImage(a.contentType) ? (
                            // eslint-disable-next-line @next/next/no-img-element -- private files, served with a session check
                            <img
                              src={`/api/files/${a.fileId}`}
                              alt={a.name}
                              className="h-24 w-36 object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <span className="flex items-center gap-2 px-3 py-2">
                              <FileText aria-hidden className="size-4 text-muted" />
                              <span className="max-w-48 truncate">{a.name}</span>
                              <span className="text-muted">{formatBytes(a.size)}</span>
                            </span>
                          )}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <p className="mt-1 px-1 text-xs text-muted">
                {msg.pending ? "Sending…" : <RelativeTime date={msg.createdAt} />}
                {own && msg.id === lastMine?.id && !msg.pending && (msg.readAt ? ", seen" : ", delivered")}
              </p>
            </li>
          );
        })}
        <div ref={bottom} />
      </ol>

      {/* Files can be dropped anywhere on the composer, or pasted into the message box. */}
      <form
        onSubmit={submit}
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes("Files")) return;
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={(e) => {
          if (!e.dataTransfer.files.length) return;
          e.preventDefault();
          setDragging(false);
          void files.add(e.dataTransfer.files);
        }}
        className={cn(
          "relative border-t border-line p-3 transition-colors",
          dragging && "bg-accent/5 outline-2 -outline-offset-2 outline-accent outline-dashed",
        )}
      >
        {dragging && (
          <p className="pointer-events-none absolute inset-0 z-10 grid place-items-center text-base font-medium text-fg">
            Drop to attach
          </p>
        )}
        <div className="mb-2">
          <AttachmentChips items={files.items} onRemove={files.remove} />
        </div>
        <div className="flex items-end gap-2">
          <label htmlFor={`compose-${projectId}`} className="sr-only">
            Message
          </label>
          <textarea
            id={`compose-${projectId}`}
            rows={2}
            maxLength={5000}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            onPaste={(e) => {
              if (!e.clipboardData.files.length) return;
              e.preventDefault();
              void files.add(e.clipboardData.files);
            }}
            placeholder="Write a message. Enter sends, Shift + Enter adds a line."
            className={`${inputClass} min-h-12 flex-1 resize-none`}
          />
          <button
            type="submit"
            disabled={(!text.trim() && !files.ids.length) || files.busy}
            aria-label="Send message"
            className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-on-accent transition-colors hover:bg-accent-hover disabled:opacity-40"
          >
            <SendHorizontal aria-hidden className="size-5" />
          </button>
        </div>
        <div className="mt-2">
          <AttachButton onFiles={files.add} />
        </div>
      </form>
    </div>
  );
}
