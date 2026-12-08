"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { inquiries } from "@/lib/db/schema";
import { inquiryUpdateSchema } from "@/lib/validation";
import { adminAction, zodFailure, type ActionResult } from "./result";

export async function updateInquiry(input: z.input<typeof inquiryUpdateSchema>): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = inquiryUpdateSchema.safeParse(input);
    if (!parsed.success) return zodFailure(parsed.error);
    const { id, ...values } = parsed.data;
    const [row] = await (
      await getDb()
    )
      .update(inquiries)
      .set(values)
      .where(eq(inquiries.id, id))
      .returning({ id: inquiries.id });
    if (!row) return { ok: false, message: "This inquiry no longer exists. It may have been deleted." };
    return { ok: true, message: "Saved" };
  });
}

/** Called when an inquiry is opened. */
export async function markInquiryRead(id: number): Promise<ActionResult> {
  return adminAction(async () => {
    const parsedId = z.number().int().positive().parse(id);
    await (await getDb()).update(inquiries).set({ isRead: true }).where(eq(inquiries.id, parsedId));
    return { ok: true };
  });
}

/** For spam. Real inquiries are better marked Lost so the history stays. */
export async function deleteInquiry(id: number): Promise<ActionResult> {
  return adminAction(async () => {
    const parsedId = z.number().int().positive().parse(id);
    await (await getDb()).delete(inquiries).where(eq(inquiries.id, parsedId));
    redirect("/admin/inquiries?deleted=1");
  });
}
