"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db/client";
import { tags } from "@/lib/db/queries";
import { templates } from "@/lib/db/schema";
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
