import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, get } from "@vercel/blob";

/**
 * Where client files live.
 * - "blob": Vercel Blob (BLOB_READ_WRITE_TOKEN set). Browsers upload straight to it, with progress.
 * - "local": a .uploads folder in the project, outside public/. Local development only.
 * - "off": on Vercel without a Blob store. Uploads are refused with a clear message.
 *
 * Either way, files are only ever served through /api/files/[id], which checks who's asking. Their storage
 * addresses never reach the browser.
 */
export type StorageMode = "blob" | "local" | "off";

export function storageMode(): StorageMode {
  if (process.env.BLOB_READ_WRITE_TOKEN) return "blob";
  return process.env.VERCEL ? "off" : "local";
}

/**
 * Blob access for client files. "private" needs a private Blob store; a public store only accepts "public"
 * (files then sit at long, unguessable addresses, still only handed out through /api/files/[id]).
 */
export function blobAccess(): "public" | "private" {
  return process.env.BLOB_CLIENT_FILES_ACCESS === "private" ? "private" : "public";
}

export { allowedTypes, isInlineType, MAX_FILE_BYTES } from "./file-types";

/** Every client's files sit under their own folder, which uploads are checked against. */
export function clientFolder(clientId: string): string {
  return `clients/${clientId}/`;
}

export function safeFileName(name: string): string {
  const cleaned = name
    .normalize("NFKD")
    .replace(/[^\w.\- ]+/g, "")
    .replace(/\s+/g, "-")
    .slice(-80);
  return cleaned || "file";
}

const localRoot = () => path.join(process.cwd(), ".uploads");

/** Local development: saves under .uploads/ and returns the stored address. */
export async function saveLocal(clientId: string, file: File): Promise<{ url: string; pathname: string }> {
  const pathname = `${clientFolder(clientId)}${randomUUID()}-${safeFileName(file.name)}`;
  const full = path.join(localRoot(), pathname);
  if (!full.startsWith(localRoot())) throw new Error("Bad path");
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, Buffer.from(await file.arrayBuffer()));
  return { url: `local:${pathname}`, pathname };
}

/** The file's bytes as a stream, wherever it lives. Null if it's gone. */
export async function openStored(url: string): Promise<ReadableStream<Uint8Array> | null> {
  if (url.startsWith("local:")) {
    const full = path.join(localRoot(), url.slice("local:".length));
    if (!full.startsWith(localRoot())) return null;
    try {
      const data = await readFile(full);
      return new Blob([data]).stream();
    } catch {
      return null;
    }
  }
  const result = await get(url, { access: blobAccess() });
  if (!result || result.statusCode !== 200) return null;
  return result.stream;
}

/** Deletes stored files. Links (non-storage URLs) are skipped. Never throws. */
export async function deleteStored(urls: string[]): Promise<void> {
  const blobs = urls.filter((u) => u.includes(".blob.vercel-storage.com"));
  const locals = urls.filter((u) => u.startsWith("local:"));
  try {
    if (blobs.length) await del(blobs);
  } catch (error) {
    console.error("Blob delete failed:", error instanceof Error ? error.message : error);
  }
  await Promise.all(
    locals.map(async (u) => {
      const full = path.join(localRoot(), u.slice("local:".length));
      if (full.startsWith(localRoot())) await unlink(full).catch(() => {});
    }),
  );
}
