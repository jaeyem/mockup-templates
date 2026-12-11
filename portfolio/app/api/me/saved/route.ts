import { getCurrentUser } from "@/lib/auth/session";
import { mySavedTemplateIds } from "@/lib/db/workspace";

/** For the hearts on public template pages (which are cached, so they ask here). */
export async function GET() {
  const me = await getCurrentUser();
  if (!me) return Response.json({ signedIn: false, ids: [] }, { headers: { "Cache-Control": "private, no-store" } });
  return Response.json(
    { signedIn: true, ids: await mySavedTemplateIds(me.id) },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
