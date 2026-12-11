import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { clientProjects, projectFiles } from "@/lib/db/schema";
import { uploadOwner } from "@/lib/file-access";
import { allowedTypes, MAX_FILE_BYTES, saveLocal, storageMode } from "@/lib/storage";

/** Local development only (no Blob store): the browser posts the file here and it's saved under .uploads/. */
export async function POST(request: Request) {
  if (storageMode() !== "local") return Response.json({ error: "Not available." }, { status: 404 });
  const me = await getCurrentUser();
  if (!me) return Response.json({ error: "Sign in to upload files." }, { status: 401 });

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return Response.json({ error: "Choose a file." }, { status: 400 });
  if (!allowedTypes[file.type]) return Response.json({ error: "That file type isn't allowed." }, { status: 400 });
  if (file.size > MAX_FILE_BYTES) return Response.json({ error: "Files can be up to 25 MB." }, { status: 400 });

  const owner = await uploadOwner(me, form.get("clientId"));
  if (!owner) return Response.json({ error: "You can't upload there." }, { status: 403 });

  const kindInput = String(form.get("kind") ?? "asset");
  const allowedKinds = me.role === "admin" ? ["deliverable", "attachment"] : ["asset", "attachment"];
  if (!allowedKinds.includes(kindInput)) return Response.json({ error: "Not allowed." }, { status: 403 });
  const kind = kindInput as "asset" | "deliverable" | "attachment";

  const projectId = Number(form.get("projectId")) || null;
  const db = await getDb();
  if (projectId) {
    const [project] = await db
      .select({ id: clientProjects.id })
      .from(clientProjects)
      .where(and(eq(clientProjects.id, projectId), eq(clientProjects.clientId, owner)));
    if (!project) return Response.json({ error: "That project isn't in this account." }, { status: 403 });
  }

  const stored = await saveLocal(owner, file);
  const [row] = await db
    .insert(projectFiles)
    .values({
      clientId: owner,
      projectId,
      uploadedBy: me.id,
      kind,
      name: file.name.slice(0, 200),
      url: stored.url,
      pathname: stored.pathname,
      contentType: file.type,
      size: file.size,
    })
    .returning();
  return Response.json({
    id: row.id,
    name: row.name,
    contentType: row.contentType,
    size: row.size,
    kind: row.kind,
    projectId: row.projectId,
    createdAt: row.createdAt.toISOString(),
  });
}
