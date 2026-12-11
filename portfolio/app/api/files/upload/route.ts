import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getCurrentUser } from "@/lib/auth/session";
import { uploadOwner } from "@/lib/file-access";
import { allowedTypes, clientFolder, MAX_FILE_BYTES, storageMode } from "@/lib/storage";

/**
 * Hands the browser a short-lived token to upload one file straight to Vercel Blob, into the right client's
 * folder, with the type and size limits enforced by Blob itself. The file is recorded afterwards by
 * recordUpload (clients) or recordDeliverable (admins), which check it again.
 */
export async function POST(request: Request) {
  if (storageMode() !== "blob") return Response.json({ error: "Uploads aren't set up." }, { status: 503 });
  const body = (await request.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request,
      async onBeforeGenerateToken(pathname, clientPayload) {
        const me = await getCurrentUser();
        if (!me) throw new Error("Sign in to upload files.");
        let requested: unknown = null;
        try {
          requested = clientPayload ? (JSON.parse(clientPayload) as { clientId?: unknown }).clientId : null;
        } catch {}
        const owner = await uploadOwner(me, requested);
        if (!owner || !pathname.startsWith(clientFolder(owner))) throw new Error("You can't upload there.");
        return {
          allowedContentTypes: Object.keys(allowedTypes),
          maximumSizeInBytes: MAX_FILE_BYTES,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ owner }),
        };
      },
    });
    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Upload failed." }, { status: 400 });
  }
}
