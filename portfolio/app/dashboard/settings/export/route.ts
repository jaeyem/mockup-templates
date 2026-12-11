import { headers } from "next/headers";
import { logActivity } from "@/lib/activity";
import { getCurrentUser } from "@/lib/auth/session";
import { exportClientData } from "@/lib/client-data";

/** "Download my data": everything we hold about the signed-in client, as one JSON file. */
export async function GET() {
  const me = await getCurrentUser();
  if (!me || me.role !== "client") return new Response("Not found", { status: 404 });
  const data = await exportClientData(me.id);
  await logActivity({ action: "data_exported", userId: me.id, headers: await headers() });
  const day = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="studiovertix-data-${day}.json"`,
      "Cache-Control": "private, no-store",
    },
  });
}
