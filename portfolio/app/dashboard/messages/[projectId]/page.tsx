import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListSkeleton } from "@/components/dashboard/skeletons";
import { Thread } from "@/components/dashboard/thread";
import { PageHeader } from "@/components/dashboard/ui";
import { markThreadRead, sendMessage } from "@/lib/actions/workspace";
import { requireClient } from "@/lib/auth/session";
import { myProject, myProjects, threadFor } from "@/lib/db/workspace";
import { blobAccess, storageMode } from "@/lib/storage";

export const metadata: Metadata = { title: "Messages" };

export default function ThreadPage({ params }: PageProps<"/dashboard/messages/[projectId]">) {
  return (
    <Suspense fallback={<ListSkeleton rows={4} />}>
      <ThreadBody params={params} />
    </Suspense>
  );
}

async function ThreadBody({ params }: { params: PageProps<"/dashboard/messages/[projectId]">["params"] }) {
  const me = await requireClient();
  const project = await myProject(me, Number((await params).projectId));
  if (!project) notFound();
  const [messages, all] = await Promise.all([threadFor(project.id), myProjects(me)]);

  return (
    <div>
      <PageHeader
        title="Messages"
        crumbs={
          all.length > 1 ? [{ label: "Messages", href: "/dashboard/messages" }, { label: project.title }] : undefined
        }
        description={`About ${project.title}. We usually reply within one working day.`}
      />
      <Thread
        projectId={project.id}
        clientId={me.id}
        viewer="client"
        storage={{ mode: storageMode(), access: blobAccess() }}
        send={sendMessage}
        onOpen={markThreadRead}
        initial={messages.map((m) => ({
          id: m.id,
          body: m.body,
          fromTeam: m.fromTeam,
          senderName: m.fromTeam ? "StudioVertix" : me.name,
          attachments: m.attachments,
          readAt: m.readAt?.toISOString() ?? null,
          createdAt: m.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
