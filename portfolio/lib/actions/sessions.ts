"use server";

import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { logActivity } from "@/lib/activity";
import { getAuth } from "@/lib/auth/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { session } from "@/lib/db/schema";

/**
 * Signs out one device from Settings. The page only knows session ids (tokens never reach the browser), so the
 * token is looked up here, limited to the signed-in user's own sessions.
 */
export async function revokeSessionById(id: string): Promise<{ ok: boolean; message?: string }> {
  const me = await getCurrentUser();
  if (!me) return { ok: false, message: "You're signed out." };
  const db = await getDb();
  const [row] = await db
    .select({ token: session.token })
    .from(session)
    .where(and(eq(session.id, id), eq(session.userId, me.id)));
  if (!row) return { ok: false, message: "That device is already signed out." };
  const ctx = await (await getAuth()).$context;
  await ctx.internalAdapter.deleteSession(row.token);
  await logActivity({ action: "session_revoked", userId: me.id, headers: await headers() });
  return { ok: true };
}
