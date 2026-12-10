import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import GithubSlugger from "github-slugger";
import { cacheLife } from "next/cache";

export type TocItem = { id: string; text: string };

/**
 * The "## " headings of content/legal/<name>.mdx, with the ids rehype-slug gives them (same slugger,
 * same order, every heading level counted so repeated titles get the same -1, -2 suffixes).
 */
export async function legalToc(name: "privacy" | "terms"): Promise<TocItem[]> {
  "use cache";
  // The file only changes with a deploy.
  cacheLife("max");
  const source = await readFile(join(process.cwd(), "content", "legal", `${name}.mdx`), "utf8");
  const slugger = new GithubSlugger();
  const items: TocItem[] = [];
  for (const [, hashes, text] of source.matchAll(/^(#{1,6})\s+(.+?)\s*$/gm)) {
    const id = slugger.slug(text);
    if (hashes.length === 2) items.push({ id, text });
  }
  return items;
}
