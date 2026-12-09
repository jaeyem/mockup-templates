"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db/client";
import { tags } from "@/lib/db/queries";
import { projects } from "@/lib/db/schema";
import { projectSchema, type ProjectInput } from "@/lib/validation";
import { adminAction, isUniqueViolation, zodFailure, type ActionResult } from "./result";

function refresh(...slugs: (string | undefined)[]) {
  updateTag(tags.projects);
  updateTag(tags.testimonials);
  for (const slug of new Set(slugs)) if (slug) updateTag(tags.project(slug));
}

export async function saveProject(id: number | null, input: ProjectInput): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = projectSchema.safeParse(input);
    if (!parsed.success) return zodFailure(parsed.error);
    const d = parsed.data;
    const values = {
      ...d,
      coverImage: d.coverImage || null,
      resultStat: d.resultStat || null,
      platform: d.platform || null,
      liveUrl: d.liveUrl || null,
    };
    const db = await getDb();
    let previousSlug: string | undefined;
    try {
      if (id) {
        const [prev] = await db.select({ slug: projects.slug }).from(projects).where(eq(projects.id, id));
        if (!prev) return { ok: false, message: "This project no longer exists. It may have been deleted." };
        previousSlug = prev.slug;
        await db.update(projects).set(values).where(eq(projects.id, id));
      } else {
        await db.insert(projects).values(values);
      }
    } catch (error) {
      if (isUniqueViolation(error)) {
        return {
          ok: false,
          message: "Choose a different slug.",
          fieldErrors: { slug: "Another project already uses this slug." },
        };
      }
      throw error;
    }
    refresh(d.slug, previousSlug);
    redirect(`/admin/projects?saved=${encodeURIComponent(d.title)}`);
  });
}

export async function deleteProject(id: number): Promise<ActionResult> {
  return adminAction(async () => {
    const [row] = await (
      await getDb()
    )
      .delete(projects)
      .where(eq(projects.id, id))
      .returning({ slug: projects.slug, title: projects.title });
    if (!row) return { ok: false, message: "This project was already deleted." };
    refresh(row.slug);
    redirect(`/admin/projects?deleted=${encodeURIComponent(row.title)}`);
  });
}
