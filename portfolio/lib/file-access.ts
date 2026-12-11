import "server-only";
import { eq } from "drizzle-orm";
import type { CurrentUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { user } from "@/lib/db/schema";

/**
 * Whose folder an upload goes into. A client always uploads into their own; an admin uploads into the folder
 * of the client named in the request (who must exist and be a client).
 */
export async function uploadOwner(me: CurrentUser, requestedClientId: unknown): Promise<string | null> {
  if (me.role === "client") return me.id;
  if (typeof requestedClientId !== "string" || !requestedClientId) return null;
  const [row] = await (
    await getDb()
  )
    .select({ id: user.id, role: user.role })
    .from(user)
    .where(eq(user.id, requestedClientId));
  return row && row.role !== "admin" ? row.id : null;
}
