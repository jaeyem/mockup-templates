import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { RequestStatusSelect } from "@/components/admin/workspace/controls";
import { Deliverables } from "@/components/admin/workspace/deliverables";
import { ProjectEditor } from "@/components/admin/workspace/project-editor";
import { RelativeTime } from "@/components/dashboard/relative-time";
import { Panel, Pill } from "@/components/dashboard/ui";
import { ButtonLink } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/session";
import { getAdminProject } from "@/lib/db/admin-workspace";
import { hasDatabase } from "@/lib/db/client";
import { formatBytes, typeLabel } from "@/lib/file-types";
import { stages, type Stage } from "@/lib/stages";
import { blobAccess, storageMode } from "@/lib/storage";

export const instant = false;

export const metadata: Metadata = { title: "Client project" };

export default async function ClientProjectPage({ params }: PageProps<"/admin/client-projects/[id]">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const data = await getAdminProject(Number((await params).id));
  if (!data) notFound();
  const { project, client, milestones, files, requests, unreadMessages } = data;
  const deliverables = files.filter((f) => f.kind === "deliverable");
  const clientFiles = files.filter((f) => f.kind === "asset");
  const revisionsUsed = requests.filter((r) => r.kind === "revision").length;
  const milestoneDates = Object.fromEntries(
    stages.map((s) => [s, milestones.find((m) => m.stage === s)?.dueDate ?? ""]),
  ) as Record<Stage, string>;

  return (
    <>
      <BackLink href={`/admin/clients/${client.id}`}>{client.businessName ?? client.name}</BackLink>
      <AdminPageHeader
        title={project.title}
        action={
          <div className="flex flex-wrap gap-2">
            {project.stagingUrl && (
              <a
                href={project.stagingUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-line-strong px-5 text-base hover:border-fg"
              >
                Preview
                <ExternalLink aria-hidden className="size-4" />
              </a>
            )}
            <ButtonLink href={`/admin/messages/${project.id}`}>
              Messages{unreadMessages > 0 ? ` (${unreadMessages} new)` : ""}
            </ButtonLink>
          </div>
        }
      >
        For {client.name}, {client.email}
      </AdminPageHeader>

      <div className="grid gap-6 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <Panel title="Progress and timeline">
            <ProjectEditor
              project={{
                id: project.id,
                title: project.title,
                status: project.status,
                progress: project.progress,
                stagingUrl: project.stagingUrl ?? "",
                startDate: project.startDate ?? "",
                estLaunchDate: project.estLaunchDate ?? "",
                revisionRounds: project.revisionRounds,
                milestones: milestoneDates,
              }}
            />
          </Panel>
        </div>

        <div className="space-y-6 xl:col-span-2">
          <Panel title="Shared with the client" id="deliverables">
            <Deliverables
              projectId={project.id}
              clientId={client.id}
              storage={{ mode: storageMode(), access: blobAccess() }}
              files={deliverables.map((f) => ({
                id: f.id,
                name: f.name,
                size: f.size,
                isLink: !f.pathname,
                url: f.url,
                createdAt: f.createdAt.toISOString(),
              }))}
            />
          </Panel>

          <Panel title={`Change requests (${revisionsUsed} of ${project.revisionRounds} rounds used)`}>
            {requests.length === 0 ? (
              <p className="text-base text-muted">No requests yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {requests.map((r) => (
                  <li key={r.id} className="space-y-2 py-3">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-base whitespace-pre-wrap">{r.description}</p>
                      <RequestStatusSelect
                        id={r.id}
                        status={r.status}
                        label={`request from ${r.createdAt.toISOString().slice(0, 10)}`}
                      />
                    </div>
                    <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
                      {r.kind === "support" && <Pill tone="neutral">Care plan</Pill>}
                      <RelativeTime date={r.createdAt} />
                      {r.screenshots.map((s) => (
                        <a
                          key={s.fileId}
                          href={`/api/files/${s.fileId}`}
                          target="_blank"
                          rel="noreferrer"
                          className="underline underline-offset-4"
                        >
                          {s.name}
                        </a>
                      ))}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Files from the client">
            {clientFiles.length === 0 ? (
              <p className="text-base text-muted">Nothing uploaded yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {clientFiles.map((f) => (
                  <li key={f.id} className="flex items-center gap-3 py-2.5">
                    <a
                      href={`/api/files/${f.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="min-w-0 flex-1 truncate underline-offset-4 hover:underline"
                    >
                      {f.name}
                    </a>
                    <span className="text-sm text-muted">
                      {typeLabel(f.contentType)}, {formatBytes(f.size)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
