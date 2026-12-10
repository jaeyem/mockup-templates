"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db/client";
import { tags } from "@/lib/db/queries";
import { teamMembers } from "@/lib/db/schema";
import { teamMemberSchema, type TeamMemberInput } from "@/lib/validation";
import { adminAction, zodFailure, type ActionResult } from "./result";

export async function saveTeamMember(id: number | null, input: TeamMemberInput): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = teamMemberSchema.safeParse(input);
    if (!parsed.success) return zodFailure(parsed.error);
    const values = { ...parsed.data, photo: parsed.data.photo || null };
    const db = await getDb();
    if (id) {
      const [row] = await db
        .update(teamMembers)
        .set(values)
        .where(eq(teamMembers.id, id))
        .returning({ id: teamMembers.id });
      if (!row) return { ok: false, message: "This person is no longer on the team list. They may have been deleted." };
    } else {
      await db.insert(teamMembers).values(values);
    }
    updateTag(tags.team);
    redirect(`/admin/team?saved=${encodeURIComponent(parsed.data.name)}`);
  });
}

export async function deleteTeamMember(id: number): Promise<ActionResult> {
  return adminAction(async () => {
    const [row] = await (
      await getDb()
    )
      .delete(teamMembers)
      .where(eq(teamMembers.id, id))
      .returning({ name: teamMembers.name });
    if (!row) return { ok: false, message: "This person was already deleted." };
    updateTag(tags.team);
    redirect(`/admin/team?deleted=${encodeURIComponent(row.name)}`);
  });
}
