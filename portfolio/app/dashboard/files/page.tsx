import type { Metadata } from "next";
import { Suspense } from "react";
import { FilesManager } from "@/components/dashboard/files-manager";
import { ListSkeleton } from "@/components/dashboard/skeletons";
import { PageHeader } from "@/components/dashboard/ui";
import { requireClient } from "@/lib/auth/session";
import { myFiles, myProjects } from "@/lib/db/workspace";
import { blobAccess, storageMode } from "@/lib/storage";

export const metadata: Metadata = { title: "Files" };

export default function FilesPage() {
  return (
    <Suspense fallback={<ListSkeleton rows={3} />}>
      <Files />
    </Suspense>
  );
}

async function Files() {
  const me = await requireClient();
  const [files, projects] = await Promise.all([myFiles(me), myProjects(me)]);
  const current = projects.find((p) => p.status !== "live") ?? projects[0] ?? null;
  return (
    <div>
      <PageHeader
        title="Files"
        description="Your logo, photos and text for the site, and everything we share back with you."
      />
      <FilesManager
        clientId={me.id}
        projectId={current?.id ?? null}
        storage={{ mode: storageMode(), access: blobAccess() }}
        files={files.map((f) => ({
          id: f.id,
          name: f.name,
          contentType: f.contentType,
          size: f.size,
          kind: f.kind,
          isLink: !f.pathname,
          mine: f.uploadedBy === me.id,
          createdAt: f.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
