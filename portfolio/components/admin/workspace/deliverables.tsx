"use client";

import { FileText, Link2, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { adminInput } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import {
  addDeliverableLink,
  announceDeliverable,
  deleteTeamFile,
  recordTeamUpload,
} from "@/lib/actions/admin-workspace";
import { acceptList, formatBytes } from "@/lib/file-types";
import { uploadFile, type StorageInfo } from "@/lib/upload-client";

export type TeamFile = { id: number; name: string; size: number; isLink: boolean; url: string; createdAt: string };

/** Files and links we share with the client. Each one notifies them. */
export function Deliverables({
  projectId,
  clientId,
  storage,
  files,
}: {
  projectId: number;
  clientId: string;
  storage: StorageInfo;
  files: TeamFile[];
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [uploads, setUploads] = useState<{ name: string; progress: number }[]>([]);
  const [linkName, setLinkName] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  async function upload(list: FileList | null) {
    if (!list) return;
    for (const file of Array.from(list)) {
      setUploads((u) => [...u, { name: file.name, progress: 0 }]);
      try {
        const uploaded = await uploadFile(file, {
          storage,
          clientId,
          projectId,
          kind: "deliverable",
          record: recordTeamUpload,
          onProgress: (progress) => setUploads((u) => u.map((x) => (x.name === file.name ? { ...x, progress } : x))),
        });
        // Blob uploads notify while recording; local uploads are recorded by the route, so announce here.
        if (storage.mode === "local") await announceDeliverable(uploaded.id);
        toast.success(`Shared ${file.name}`);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Upload failed.");
      } finally {
        setUploads((u) => u.filter((x) => x.name !== file.name));
      }
    }
    if (input.current) input.current.value = "";
    router.refresh();
  }

  function addLink(e: FormEvent) {
    e.preventDefault();
    setLinkError(null);
    startTransition(async () => {
      const result = await addDeliverableLink({ projectId, name: linkName, url: linkUrl });
      if (!result.ok) return setLinkError(result.message);
      setLinkName("");
      setLinkUrl("");
      toast.success("Link shared");
      router.refresh();
    });
  }

  function remove(file: TeamFile) {
    if (!confirm(`Delete ${file.name}? The client will no longer see it.`)) return;
    startTransition(async () => {
      const result = await deleteTeamFile(file.id);
      if (!result.ok) toast.error(result.message);
      else toast.success("File deleted");
      router.refresh();
    });
  }

  return (
    <div className="space-y-5">
      {files.length === 0 ? (
        <p className="text-base text-muted">Nothing shared yet. Designs, documents and handover files go here.</p>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {files.map((f) => (
            <li key={f.id} className="flex items-center gap-3 py-3">
              {f.isLink ? (
                <Link2 aria-hidden className="size-4 text-muted" />
              ) : (
                <FileText aria-hidden className="size-4 text-muted" />
              )}
              <a
                href={f.isLink ? f.url : `/api/files/${f.id}`}
                target="_blank"
                rel="noreferrer"
                className="min-w-0 flex-1 truncate font-medium underline-offset-4 hover:underline"
              >
                {f.name}
              </a>
              {!f.isLink && <span className="text-sm text-muted">{formatBytes(f.size)}</span>}
              <button
                type="button"
                onClick={() => remove(f)}
                aria-label={`Delete ${f.name}`}
                className="grid size-9 place-items-center rounded-field text-muted hover:bg-raised hover:text-danger"
              >
                <Trash2 aria-hidden className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {uploads.map((u) => (
        <div key={u.name} className="text-sm">
          <div className="flex justify-between">
            <span className="truncate">{u.name}</span>
            <span className="text-muted tabular-nums">{u.progress}%</span>
          </div>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-line">
            <div
              className="h-full origin-left bg-accent transition-transform"
              style={{ transform: `scaleX(${u.progress / 100})` }}
            />
          </div>
        </div>
      ))}

      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant="secondary"
          disabled={storage.mode === "off"}
          onClick={() => input.current?.click()}
        >
          <Upload aria-hidden className="size-4" />
          Upload files
        </Button>
        <input
          ref={input}
          type="file"
          multiple
          accept={acceptList}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => upload(e.target.files)}
        />
      </div>

      <form onSubmit={addLink} method="post" noValidate className="grid gap-3 border-t border-line pt-4">
        <label className="block text-sm font-medium">
          Link name
          <input
            value={linkName}
            onChange={(e) => setLinkName(e.target.value)}
            placeholder="Homepage design"
            className={`${adminInput} mt-1`}
          />
        </label>
        <label className="block text-sm font-medium">
          Address
          <input
            type="url"
            inputMode="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://www.figma.com/…"
            className={`${adminInput} mt-1`}
          />
        </label>
        {linkError && <p className="text-sm font-medium text-danger">{linkError}</p>}
        <Button type="submit" variant="secondary" loading={pending} className="justify-self-start">
          Share link
        </Button>
      </form>
    </div>
  );
}
