"use server";

import { and, eq, ne } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db/client";
import { tags } from "@/lib/db/queries";
import { pricingPackages } from "@/lib/db/schema";
import { pricingSchema, type PricingInput } from "@/lib/validation";
import { adminAction, zodFailure, type ActionResult } from "./result";

export async function savePackage(id: number | null, input: PricingInput): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = pricingSchema.safeParse(input);
    if (!parsed.success) return zodFailure(parsed.error);
    const db = await getDb();
    let savedId: number;
    if (id) {
      const [row] = await db
        .update(pricingPackages)
        .set(parsed.data)
        .where(eq(pricingPackages.id, id))
        .returning({ id: pricingPackages.id });
      if (!row) return { ok: false, message: "This package no longer exists. It may have been deleted." };
      savedId = row.id;
    } else {
      const [row] = await db.insert(pricingPackages).values(parsed.data).returning({ id: pricingPackages.id });
      savedId = row!.id;
    }
    // Only one package can be "Most popular": highlighting this one clears the rest.
    if (parsed.data.isHighlighted) {
      await db
        .update(pricingPackages)
        .set({ isHighlighted: false })
        .where(and(ne(pricingPackages.id, savedId), eq(pricingPackages.isHighlighted, true)));
    }
    updateTag(tags.pricing);
    redirect(`/admin/pricing?saved=${encodeURIComponent(parsed.data.name)}`);
  });
}

export async function deletePackage(id: number): Promise<ActionResult> {
  return adminAction(async () => {
    const [row] = await (
      await getDb()
    )
      .delete(pricingPackages)
      .where(eq(pricingPackages.id, id))
      .returning({ name: pricingPackages.name });
    if (!row) return { ok: false, message: "This package was already deleted." };
    updateTag(tags.pricing);
    redirect(`/admin/pricing?deleted=${encodeURIComponent(row.name)}`);
  });
}
