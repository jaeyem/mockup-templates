"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db/client";
import { tags } from "@/lib/db/queries";
import { faqs } from "@/lib/db/schema";
import { faqSchema, type FaqInput } from "@/lib/validation";
import { adminAction, zodFailure, type ActionResult } from "./result";

export async function saveFaq(id: number | null, input: FaqInput): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = faqSchema.safeParse(input);
    if (!parsed.success) return zodFailure(parsed.error);
    const db = await getDb();
    if (id) {
      const [row] = await db.update(faqs).set(parsed.data).where(eq(faqs.id, id)).returning({ id: faqs.id });
      if (!row) return { ok: false, message: "This question no longer exists. It may have been deleted." };
    } else {
      await db.insert(faqs).values(parsed.data);
    }
    updateTag(tags.faqs);
    redirect(`/admin/faqs?saved=${encodeURIComponent(parsed.data.question)}`);
  });
}

export async function deleteFaq(id: number): Promise<ActionResult> {
  return adminAction(async () => {
    const [row] = await (await getDb()).delete(faqs).where(eq(faqs.id, id)).returning({ question: faqs.question });
    if (!row) return { ok: false, message: "This question was already deleted." };
    updateTag(tags.faqs);
    redirect(`/admin/faqs?deleted=${encodeURIComponent(row.question)}`);
  });
}
