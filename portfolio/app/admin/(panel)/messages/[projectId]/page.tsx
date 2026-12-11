import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { TeamThread } from "@/components/admin/workspace/controls";
import { requireAdminPage } from "@/lib/auth/session";
import { adminThread, getAdminProject } from "@/lib/db/admin-workspace";
import { hasDatabase } from "@/lib/db/client";
import { site } from "@/lib/site";
import { blobAccess, storageMode } from "@/lib/storage";

export const instant = false;

export const metadata: Metadata = { title: "Conversation" };

export default async function AdminThreadPage({ params }: PageProps<"/admin/messages/[projectId]">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const data = await getAdminProject(Number((await params).projectId));
  if (!data) notFound();
  const { project, client } = data;
  const rows = await adminThread(project.id);

  return (
    <>
      <BackLink href="/admin/messages">All messages</BackLink>
      <AdminPageHeader title={client.businessName ?? client.name}>
        About{" "}
        <Link
          href={`/admin/client-projects/${project.id}`}
          className="underline decoration-line-strong underline-offset-4 hover:decoration-accent"
        >
          {project.title}
        </Link>
        . They get an email for each reply, unless they&apos;ve turned that off.
      </AdminPageHeader>
      <div className="max-w-3xl">
        <TeamThread
          projectId={project.id}
          clientId={client.id}
          storage={{ mode: storageMode(), access: blobAccess() }}
          initial={rows.map(({ message: m, senderName }) => ({
            id: m.id,
            body: m.body,
            fromTeam: m.fromTeam,
            senderName: m.fromTeam ? (senderName ? `${senderName}, ${site.name}` : site.name) : client.name,
            attachments: m.attachments,
            readAt: m.readAt?.toISOString() ?? null,
            createdAt: m.createdAt.toISOString(),
          }))}
        />
      </div>
    </>
  );
}
