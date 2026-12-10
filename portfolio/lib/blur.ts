import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import sharp from "sharp";

/**
 * A tiny blurred preview of the top of a full-page screenshot, as a data URL, for the frame to show
 * while the real image loads. `ratio` is the frame's width ÷ height, so the crop matches what the
 * frame shows first. Only images in public/ get one; uploads (https://) and missing files return
 * undefined and the frame falls back to a tinted panel.
 */
export async function topBlur(src: string | null | undefined, ratio: number): Promise<string | undefined> {
  "use cache";
  cacheLife("max");
  if (!src || !src.startsWith("/") || src.includes("..")) return undefined;
  try {
    const input = await readFile(join(process.cwd(), "public", src));
    const image = sharp(input);
    const { width = 0, height = 0 } = await image.metadata();
    if (!width || !height) return undefined;
    const buffer = await image
      .extract({ left: 0, top: 0, width, height: Math.min(height, Math.round(width / ratio)) })
      .resize(24)
      .jpeg({ quality: 50 })
      .toBuffer();
    return `data:image/jpeg;base64,${buffer.toString("base64")}`;
  } catch {
    return undefined;
  }
}
