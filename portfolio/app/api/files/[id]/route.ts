import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { projectFiles } from "@/lib/db/schema";
import { isInlineType, openStored } from "@/lib/storage";

/**
 * Serves a client file, only to that client and to admins. Everyone else gets a 404, so file ids can't be
 * probed. Images and PDFs show inline; everything else (SVGs included) downloads.
 */
export async function GET(request: Request, { params }: RouteContext<"/api/files/[id]">) {
  const me = await getCurrentUser();
  const id = Number((await params).id);
  if (!me || !Number.isSafeInteger(id) || id < 1) return new Response("Not found", { status: 404 });

  const [file] = await (await getDb()).select().from(projectFiles).where(eq(projectFiles.id, id));
  if (!file || (me.role !== "admin" && file.clientId !== me.id)) return new Response("Not found", { status: 404 });

  // A shared link, not a stored file.
  if (!file.pathname) return Response.redirect(file.url, 302);

  const stream = await openStored(file.url);
  if (!stream) return new Response("This file is no longer available.", { status: 410 });

  const download = new URL(request.url).searchParams.has("download") || !isInlineType(file.contentType);
  const name = encodeURIComponent(file.name);
  return new Response(stream, {
    headers: {
      "Content-Type": file.contentType || "application/octet-stream",
      "Content-Length": String(file.size),
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${name}`,
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
