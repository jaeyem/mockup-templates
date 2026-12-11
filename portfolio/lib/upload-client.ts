"use client";

import { upload } from "@vercel/blob/client";
import type { UploadedFile, Result } from "@/lib/actions/workspace";
import { allowedTypes, formatBytes, MAX_FILE_BYTES } from "@/lib/file-types";

export type StorageInfo = { mode: "blob" | "local" | "off"; access: "public" | "private" };

type Kind = "asset" | "attachment" | "deliverable";

type Recorder<K extends Kind> = (input: {
  url: string;
  pathname: string;
  name: string;
  projectId: number | null;
  kind: K;
  clientId?: string;
}) => Promise<Result<UploadedFile>>;

/** Checks a file before uploading. Returns the problem in plain words, or null. */
export function checkFile(file: File): string | null {
  if (!allowedTypes[file.type])
    return `${file.name}: that file type isn't supported. Use images, PDFs, documents or ZIPs.`;
  if (file.size > MAX_FILE_BYTES) return `${file.name} is ${formatBytes(file.size)}. Files can be up to 25 MB.`;
  return null;
}

function safeName(name: string) {
  return (
    name
      .normalize("NFKD")
      .replace(/[^\w.\- ]+/g, "")
      .replace(/\s+/g, "-")
      .slice(-80) || "file"
  );
}

/**
 * Uploads one file with progress (0 to 100), then records it. Vercel Blob in production (straight from the
 * browser); a local route in development.
 */
export async function uploadFile<K extends Kind>(
  file: File,
  opts: {
    storage: StorageInfo;
    clientId: string;
    projectId: number | null;
    kind: K;
    onProgress: (percent: number) => void;
    record: Recorder<K>;
    signal?: AbortSignal;
  },
): Promise<UploadedFile> {
  const problem = checkFile(file);
  if (problem) throw new Error(problem);

  if (opts.storage.mode === "off") throw new Error("Uploads aren't set up yet. Email the file to us for now.");

  if (opts.storage.mode === "blob") {
    const blob = await upload(`clients/${opts.clientId}/${safeName(file.name)}`, file, {
      access: opts.storage.access,
      handleUploadUrl: "/api/files/upload",
      clientPayload: JSON.stringify({ clientId: opts.clientId }),
      multipart: file.size > 8 * 1024 * 1024,
      contentType: file.type,
      abortSignal: opts.signal,
      onUploadProgress: ({ percentage }) => opts.onProgress(Math.round(percentage)),
    });
    const result = await opts.record({
      url: blob.url,
      pathname: blob.pathname,
      name: file.name.slice(0, 200),
      projectId: opts.projectId,
      kind: opts.kind,
      clientId: opts.clientId,
    });
    if (!result.ok || !result.data) throw new Error(result.ok ? "Upload failed." : result.message);
    return result.data;
  }

  return new Promise<UploadedFile>((resolve, reject) => {
    const form = new FormData();
    form.set("file", file);
    form.set("kind", opts.kind);
    form.set("clientId", opts.clientId);
    if (opts.projectId) form.set("projectId", String(opts.projectId));
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/files/local");
    xhr.upload.onprogress = (e) => e.lengthComputable && opts.onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      const body = JSON.parse(xhr.responseText || "{}") as UploadedFile & { error?: string };
      if (xhr.status >= 200 && xhr.status < 300) resolve(body);
      else reject(new Error(body.error ?? "Upload failed."));
    };
    xhr.onerror = () => reject(new Error("The upload was interrupted. Check your connection and try again."));
    opts.signal?.addEventListener("abort", () => xhr.abort());
    xhr.send(form);
  });
}
