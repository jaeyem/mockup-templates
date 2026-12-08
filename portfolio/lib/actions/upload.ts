"use server";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import { adminAction, type ActionResult } from "./result";

const MAX_BYTES = 8 * 1024 * 1024;
const TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
};

/**
 * Uploads a project screenshot to Vercel Blob and returns its public URL.
 * In local development without a Blob token, files are written to public/uploads instead.
 */
export async function uploadImage(formData: FormData): Promise<ActionResult> {
  return adminAction(async () => {
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return { ok: false, message: "Choose an image to upload." };
    }
    const ext = TYPES[file.type];
    if (!ext) return { ok: false, message: "Use a PNG, JPG, WebP or AVIF image." };
    if (file.size > MAX_BYTES)
      return { ok: false, message: "That image is over 8 MB. Export a smaller version and try again." };

    const name = `${randomUUID()}.${ext}`;

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`projects/${name}`, file, { access: "public", contentType: file.type });
      return { ok: true, url: blob.url };
    }

    if (process.env.NODE_ENV === "development") {
      const dir = path.join(process.cwd(), "public", "uploads");
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
      return { ok: true, url: `/uploads/${name}` };
    }

    return { ok: false, message: "Image uploads aren't set up. Add BLOB_READ_WRITE_TOKEN in Vercel, then redeploy." };
  });
}
