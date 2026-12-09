"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db/client";
import { tags } from "@/lib/db/queries";
import { services } from "@/lib/db/schema";
import { serviceSchema, type ServiceInput } from "@/lib/validation";
import { adminAction, zodFailure, type ActionResult } from "./result";

export async function saveService(id: number | null, input: ServiceInput): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = serviceSchema.safeParse(input);
    if (!parsed.success) return zodFailure(parsed.error);
    const values = { ...parsed.data, image: parsed.data.image || null };
    const db = await getDb();
    if (id) {
      const [row] = await db.update(services).set(values).where(eq(services.id, id)).returning({ id: services.id });
      if (!row) return { ok: false, message: "This service no longer exists. It may have been deleted." };
    } else {
      await db.insert(services).values(values);
    }
    updateTag(tags.services);
    redirect(`/admin/services?saved=${encodeURIComponent(parsed.data.name)}`);
  });
}

export async function deleteService(id: number): Promise<ActionResult> {
  return adminAction(async () => {
    const [row] = await (await getDb()).delete(services).where(eq(services.id, id)).returning({ name: services.name });
    if (!row) return { ok: false, message: "This service was already deleted." };
    updateTag(tags.services);
    redirect(`/admin/services?deleted=${encodeURIComponent(row.name)}`);
  });
}
