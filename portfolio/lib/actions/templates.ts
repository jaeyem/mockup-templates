"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db/client";
import { tags } from "@/lib/db/queries";
import { templates } from "@/lib/db/schema";
import { externalPreviewWorks, previewTarget } from "@/lib/previews";
import { templateSchema, type TemplateInput } from "@/lib/validation";
import { adminAction, isUniqueViolation, zodFailure, type ActionResult } from "./result";

function refresh(...slugs: (string | undefined)[]) {
  updateTag(tags.templates);
  for (const slug of new Set(slugs)) if (slug) updateTag(tags.template(slug));
}

export async function saveTemplate(id: number | null, input: TemplateInput): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = templateSchema.safeParse(input);
    if (!parsed.success) return zodFailure(parsed.error);
    const d = { ...parsed.data, mobilePreviewImage: parsed.data.mobilePreviewImage || null };
    // A published template must have a preview that works, so no "Live preview" button leads nowhere.
    if (d.isPublished) {
      const problem = await previewProblem(d.slug, d.livePreviewUrl);
      if (problem) {
        return {
          ok: false,
          message:
            "Preview missing. Fix the live preview address, or untick “Show on the website” and save it hidden for now.",
          fieldErrors: { livePreviewUrl: problem },
        };
      }
    }
    const db = await getDb();
    let previousSlug: string | undefined;
    try {
      if (id) {
        const [prev] = await db.select({ slug: templates.slug }).from(templates).where(eq(templates.id, id));
        if (!prev) return { ok: false, message: "This template no longer exists. It may have been deleted." };
        previousSlug = prev.slug;
        await db.update(templates).set(d).where(eq(templates.id, id));
      } else {
        await db.insert(templates).values(d);
      }
    } catch (error) {
      if (isUniqueViolation(error)) {
        return {
          ok: false,
          message: "Choose a different slug.",
          fieldErrors: { slug: "Another template already uses this slug." },
        };
      }
      throw error;
    }
    refresh(d.slug, previousSlug);
    redirect(`/admin/templates?saved=${encodeURIComponent(d.name)}`);
  });
}

/** Why a template's preview won't work, or null when it does. */
async function previewProblem(slug: string, url: string): Promise<string | null> {
  const target = previewTarget({ slug, livePreviewUrl: url });
  if (target.kind === "internal" && target.hosted) {
    return (await externalPreviewWorks(target.src))
      ? null
      : "Preview missing: that template didn't load from the template host. Check the slug in the address.";
  }
  if (target.kind === "internal") return null;
  if (target.kind === "external") {
    return (await externalPreviewWorks(target.href))
      ? null
      : "Preview missing: that address didn't load. Check that it opens in a browser.";
  }
  return url
    ? `Preview missing: there's no ${url}. Add the HTML file to templates/ and deploy.`
    : `Preview missing: there's no demo page for "${slug}". Add templates/${slug}.html and deploy, or enter another address.`;
}

export async function deleteTemplate(id: number): Promise<ActionResult> {
  return adminAction(async () => {
    const [row] = await (
      await getDb()
    )
      .delete(templates)
      .where(eq(templates.id, id))
      .returning({ slug: templates.slug, name: templates.name });
    if (!row) return { ok: false, message: "This template was already deleted." };
    refresh(row.slug);
    redirect(`/admin/templates?deleted=${encodeURIComponent(row.name)}`);
  });
}
