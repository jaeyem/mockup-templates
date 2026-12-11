"use client";

import { Download, FileArchive, FileText, Link2, Search, Trash2, UploadCloud } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { inputClass } from "@/components/auth/fields";
import { deleteMyFile, recordUpload } from "@/lib/actions/workspace";
import { acceptList, formatBytes, typeLabel } from "@/lib/file-types";
import { checkFile, uploadFile, type StorageInfo } from "@/lib/upload-client";
import { cn } from "@/lib/utils";
import { RelativeTime } from "./relative-time";
import { Empty } from "./ui";

export type FileItem = {
  id: number;
  name: string;
  contentType: string;
  size: number;
  kind: "asset" | "deliverable" | "attachment";
  isLink: boolean;
  mine: boolean;
  createdAt: string;
};

type Upload = { key: string; name: string; progress: number; error?: string };
type TypeFilter = "all" | "images" | "documents" | "other";
type SourceFilter = "all" | "mine" | "ours";

const isImage = (t: string) => /^image\/(png|jpeg|webp|avif|gif)$/.test(t);
const isDoc = (t: string) => /pdf|word|text|sheet|excel|presentation|powerpoint/.test(t);
const UNDO_MS = 5000;

/** The Files page: drop files anywhere, watch them upload, find them again with search and filters. */
export function FilesManager({
  files,
  storage,
  clientId,
  projectId,
}: {
  files: FileItem[];
  storage: StorageInfo;
  clientId: string;
  projectId: number | null;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [dragging, setDragging] = useState(false);
  const [query, setQuery] = useState("");
  const [type, setType] = useState<TypeFilter>("all");
  const [source, setSource] = useState<SourceFilter>("all");
  const [hidden, setHidden] = useState<Set<number>>(new Set());

  async function start(list: FileList | File[]) {
    const all = Array.from(list);
    for (const file of all) {
      const problem = checkFile(file);
      if (problem) {
        toast.error(problem);
        continue;
      }
      const key = `${file.name}-${Math.random()}`;
      setUploads((u) => [...u, { key, name: file.name, progress: 0 }]);
      try {
        await uploadFile(file, {
          storage,
          clientId,
          projectId,
          kind: "asset",
          record: recordUpload,
          onProgress: (progress) => setUploads((u) => u.map((x) => (x.key === key ? { ...x, progress } : x))),
        });
        setUploads((u) => u.filter((x) => x.key !== key));
        toast.success("File uploaded", { description: file.name });
        router.refresh();
      } catch (error) {
        const message = error instanceof Error ? error.message : "Upload failed.";
        setUploads((u) => u.map((x) => (x.key === key ? { ...x, error: message } : x)));
      }
    }
  }

  // Drop anywhere on the page.
  useEffect(() => {
    let depth = 0;
    const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes("Files");
    const enter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth++;
      setDragging(true);
    };
    const leave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (!depth) setDragging(false);
    };
    const over = (e: DragEvent) => {
      if (hasFiles(e)) e.preventDefault();
    };
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setDragging(false);
      if (e.dataTransfer?.files.length) void start(e.dataTransfer.files);
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragleave", leave);
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- start only reads stable props
  }, []);

  function remove(file: FileItem) {
    setHidden((h) => new Set(h).add(file.id));
    let undone = false;
    const timer = window.setTimeout(async () => {
      if (undone) return;
      const result = await deleteMyFile(file.id);
      if (!result.ok) {
        toast.error(result.message);
        setHidden((h) => {
          const next = new Set(h);
          next.delete(file.id);
          return next;
        });
      } else router.refresh();
    }, UNDO_MS);
    toast("File deleted", {
      description: file.name,
      duration: UNDO_MS,
      action: {
        label: "Undo",
        onClick: () => {
          undone = true;
          window.clearTimeout(timer);
          setHidden((h) => {
            const next = new Set(h);
            next.delete(file.id);
            return next;
          });
        },
      },
    });
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return files.filter((f) => {
      if (hidden.has(f.id)) return false;
      if (q && !f.name.toLowerCase().includes(q)) return false;
      if (source === "mine" && !f.mine) return false;
      if (source === "ours" && f.mine) return false;
      if (type === "images" && !isImage(f.contentType)) return false;
      if (type === "documents" && !isDoc(f.contentType)) return false;
      if (type === "other" && (isImage(f.contentType) || isDoc(f.contentType))) return false;
      return true;
    });
  }, [files, hidden, query, source, type]);

  const chip = (active: boolean) =>
    cn(
      "h-9 rounded-full px-3.5 text-sm font-medium transition-colors",
      active ? "bg-fg text-canvas" : "border border-line text-muted hover:border-line-strong hover:text-fg",
    );

  return (
    <div>
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="group flex w-full flex-col items-center gap-2 rounded-card border border-dashed border-line-strong bg-surface px-6 py-8 text-center transition-colors hover:border-accent"
      >
        <UploadCloud
          aria-hidden
          strokeWidth={1.5}
          className="size-8 text-muted transition-colors group-hover:text-accent"
        />
        <span className="text-lg font-medium">Drop files anywhere on this page, or choose them</span>
        <span className="text-sm text-muted">Images, PDFs, documents and ZIPs, up to 25 MB each.</span>
      </button>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        accept={acceptList}
        onChange={(e) => {
          if (e.target.files?.length) void start(e.target.files);
          e.target.value = "";
        }}
      />

      {uploads.length > 0 && (
        <ul className="mt-4 space-y-2" aria-label="Uploading">
          {uploads.map((u) => (
            <li key={u.key} className="rounded-field border border-line bg-surface px-4 py-3">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="truncate font-medium">{u.name}</span>
                {u.error ? (
                  <button
                    type="button"
                    className="shrink-0 text-muted hover:text-fg"
                    onClick={() => setUploads((list) => list.filter((x) => x.key !== u.key))}
                  >
                    Dismiss
                  </button>
                ) : (
                  <span className="nums shrink-0 text-muted">{u.progress}%</span>
                )}
              </div>
              {u.error ? (
                <p className="mt-1 text-sm text-danger">{u.error}</p>
              ) : (
                <div
                  role="progressbar"
                  aria-label={`Uploading ${u.name}`}
                  aria-valuenow={u.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="mt-2 h-1 overflow-hidden rounded-full bg-line"
                >
                  <div
                    className="h-full bg-accent transition-[width] duration-200"
                    style={{ width: `${u.progress}%` }}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {files.length === 0 ? (
        <div className="mt-8">
          <Empty title="No files yet">Upload your logo and photos so we can start designing.</Empty>
        </div>
      ) : (
        <>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search files"
                aria-label="Search files"
                className={`${inputClass} h-10 py-0 pl-10`}
              />
            </div>
            <div role="group" aria-label="File type" className="flex flex-wrap gap-1.5">
              {(["all", "images", "documents", "other"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={type === t}
                  onClick={() => setType(t)}
                  className={chip(type === t)}
                >
                  {t === "all" ? "All types" : t[0].toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
            <div role="group" aria-label="Shared by" className="flex flex-wrap gap-1.5">
              {(
                [
                  ["all", "Everyone"],
                  ["mine", "From you"],
                  ["ours", "From us"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={source === value}
                  onClick={() => setSource(value)}
                  className={chip(source === value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <p className="mt-8 text-base text-muted">No files match. Clear the search or filters to see everything.</p>
          ) : (
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              <AnimatePresence initial={false}>
                {visible.map((f) => (
                  <m.li
                    key={f.id}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.18 }}
                    className="group overflow-hidden rounded-card border border-line bg-surface"
                  >
                    <a
                      href={`/api/files/${f.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="block aspect-[4/3] bg-raised"
                      aria-label={`Open ${f.name}`}
                    >
                      {isImage(f.contentType) ? (
                        // eslint-disable-next-line @next/next/no-img-element -- private files, served with a session check
                        <img src={`/api/files/${f.id}`} alt="" loading="lazy" className="size-full object-cover" />
                      ) : (
                        <span className="grid size-full place-items-center text-muted">
                          {f.isLink ? (
                            <Link2 aria-hidden strokeWidth={1.5} className="size-8" />
                          ) : f.contentType.includes("zip") ? (
                            <FileArchive aria-hidden strokeWidth={1.5} className="size-8" />
                          ) : (
                            <FileText aria-hidden strokeWidth={1.5} className="size-8" />
                          )}
                        </span>
                      )}
                    </a>
                    <div className="p-3">
                      <p className="truncate text-sm font-medium" title={f.name}>
                        {f.name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {f.isLink ? "Link" : `${typeLabel(f.contentType, f.name)}, ${formatBytes(f.size)}`}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="text-xs text-muted">
                          {f.mine ? "You" : "Us"}, <RelativeTime date={f.createdAt} />
                        </span>
                        <span className="flex">
                          {!f.isLink && (
                            <a
                              href={`/api/files/${f.id}?download`}
                              aria-label={`Download ${f.name}`}
                              className="grid size-8 place-items-center rounded-full text-muted hover:bg-raised hover:text-fg"
                            >
                              <Download aria-hidden className="size-4" />
                            </a>
                          )}
                          {f.mine && (
                            <button
                              type="button"
                              onClick={() => remove(f)}
                              aria-label={`Delete ${f.name}`}
                              className="grid size-8 place-items-center rounded-full text-muted hover:bg-raised hover:text-danger"
                            >
                              <Trash2 aria-hidden className="size-4" />
                            </button>
                          )}
                        </span>
                      </div>
                    </div>
                  </m.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </>
      )}

      <AnimatePresence>
        {dragging && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-canvas/80 backdrop-blur-sm"
          >
            <div className="rounded-panel border-2 border-dashed border-accent px-12 py-10 text-center">
              <UploadCloud aria-hidden strokeWidth={1.5} className="mx-auto size-10 text-accent" />
              <p className="mt-3 text-2xl font-semibold">Drop to upload</p>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
