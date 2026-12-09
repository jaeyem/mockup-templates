"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db/client";
import { tags } from "@/lib/db/queries";
import { testimonials } from "@/lib/db/schema";
import { testimonialSchema, type TestimonialInput } from "@/lib/validation";
import { adminAction, zodFailure, type ActionResult } from "./result";

export async function saveTestimonial(id: number | null, input: TestimonialInput): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = testimonialSchema.safeParse(input);
    if (!parsed.success) return zodFailure(parsed.error);
    const values = { ...parsed.data, avatar: parsed.data.avatar || null };
    const db = await getDb();
    if (id) {
      const [row] = await db
        .update(testimonials)
        .set(values)
        .where(eq(testimonials.id, id))
        .returning({ id: testimonials.id });
      if (!row) return { ok: false, message: "This testimonial no longer exists. It may have been deleted." };
    } else {
      await db.insert(testimonials).values(values);
    }
    updateTag(tags.testimonials);
    redirect(`/admin/testimonials?saved=${encodeURIComponent(parsed.data.clientName)}`);
  });
}

export async function deleteTestimonial(id: number): Promise<ActionResult> {
  return adminAction(async () => {
    const [row] = await (
      await getDb()
    )
      .delete(testimonials)
      .where(eq(testimonials.id, id))
      .returning({ name: testimonials.clientName });
    if (!row) return { ok: false, message: "This testimonial was already deleted." };
    updateTag(tags.testimonials);
    redirect(`/admin/testimonials?deleted=${encodeURIComponent(row.name)}`);
  });
}
