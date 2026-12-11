"use client";

import { Paperclip, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { deleteMyFile, recordUpload, type Result, type UploadedFile } from "@/lib/actions/workspace";
import { acceptList, formatBytes } from "@/lib/file-types";
import { uploadFile, type StorageInfo } from "@/lib/upload-client";

type Item = { key: string; name: string; progress: number; file?: UploadedFile; error?: string };

/** How uploads are recorded and removed. Clients use their own actions; the team passes admin-checked ones. */
export type UploadHandlers = {
  record: (input: {
    url: string;
    pathname: string;
    name: string;
    projectId: number | null;
    kind: "attachment";
    clientId?: string;
  }) => Promise<Result<UploadedFile>>;
  remove: (fileId: number) => Promise<Result>;
};

const clientHandlers: UploadHandlers = { record: recordUpload, remove: deleteMyFile };

/**
 * "Attach files": uploads each one straight away with a progress bar, and reports the finished ids. Used by
 * messages and revision requests.
 */
export function useAttachments({
  storage,
  clientId,
  projectId,
  handlers = clientHandlers,
}: {
  storage: StorageInfo;
  clientId: string;
  projectId: number;
  handlers?: UploadHandlers;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const update = (key: string, patch: Partial<Item>) =>
    setItems((list) => list.map((i) => (i.key === key ? { ...i, ...patch } : i)));

  async function add(files: FileList | File[]) {
    for (const file of Array.from(files)) {
      const key = `${file.name}-${file.size}-${Math.random()}`;
      setItems((list) => [...list, { key, name: file.name, progress: 0 }]);
      try {
        const uploaded = await uploadFile(file, {
          storage,
          clientId,
          projectId,
          kind: "attachment",
          record: handlers.record,
          onProgress: (progress) => update(key, { progress }),
        });
        update(key, { progress: 100, file: uploaded });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Upload failed.";
        update(key, { error: message });
        toast.error(message);
      }
    }
  }

  return {
    items,
    add,
    remove: (key: string) => {
      const item = items.find((i) => i.key === key);
      // Uploaded but no longer wanted: delete it rather than leave it behind.
      if (item?.file) void handlers.remove(item.file.id);
      setItems((list) => list.filter((i) => i.key !== key));
    },
    clear: () => setItems([]),
    ids: items.filter((i) => i.file).map((i) => i.file!.id),
    files: items.filter((i) => i.file).map((i) => i.file!),
    busy: items.some((i) => !i.file && !i.error),
  };
}

export function AttachButton({
  onFiles,
  label = "Attach files",
  imagesOnly = false,
}: {
  onFiles: (files: FileList) => void;
  label?: string;
  imagesOnly?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-sm font-medium transition-colors hover:border-fg hover:bg-raised"
      >
        <Paperclip aria-hidden className="size-4" />
        {label}
      </button>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        accept={imagesOnly ? "image/png,image/jpeg,image/webp,image/gif" : acceptList}
        onChange={(e) => {
          if (e.target.files?.length) onFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </>
  );
}

export function AttachmentChips({ items, onRemove }: { items: Item[]; onRemove: (key: string) => void }) {
  if (!items.length) return null;
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Attachments">
      {items.map((i) => (
        <li
          key={i.key}
          className="relative flex max-w-full items-center gap-2 overflow-hidden rounded-full border border-line bg-raised py-1 pr-1 pl-3 text-sm"
        >
          {!i.file && !i.error && (
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 bg-accent/15 transition-[width]"
              style={{ width: `${i.progress}%` }}
            />
          )}
          <span className={`relative truncate ${i.error ? "text-danger" : ""}`}>{i.name}</span>
          <span className="nums relative text-muted">
            {i.error ? "Failed" : i.file ? formatBytes(i.file.size) : `${i.progress}%`}
          </span>
          <button
            type="button"
            onClick={() => onRemove(i.key)}
            aria-label={`Remove ${i.name}`}
            className="relative grid size-7 place-items-center rounded-full text-muted hover:bg-surface hover:text-fg"
          >
            <X aria-hidden className="size-3.5" />
          </button>
        </li>
      ))}
    </ul>
  );
}
