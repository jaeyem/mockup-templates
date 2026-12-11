import { ArrowUpRight, ExternalLink, FileText, Link2 } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RevisionSection } from "@/components/dashboard/revisions";
import { RelativeTime } from "@/components/dashboard/relative-time";
import { PageSkeleton } from "@/components/dashboard/skeletons";
import { Timeline } from "@/components/dashboard/timeline";
import { PageHeader, Panel, Pill, ProgressBar } from "@/components/dashboard/ui";
import { ButtonLink } from "@/components/ui/button";
import { requireClient } from "@/lib/auth/session";
import {
  myFiles,
  myProject,
  myRevisions,
  projectMilestonesFor,
  revisionRoundsUsed,
  stageLabels,
  stages,
} from "@/lib/db/workspace";
import { formatBytes, typeLabel } from "@/lib/file-types";
import { formatDay } from "@/lib/format";
import { blobAccess, storageMode } from "@/lib/storage";

export const metadata: Metadata = { title: "Project" };

export default function ProjectPage({ params }: PageProps<"/dashboard/projects/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Project params={params} />
    </Suspense>
  );
}

async function Project({ params }: { params: PageProps<"/dashboard/projects/[id]">["params"] }) {
  const me = await requireClient();
  const project = await myProject(me, Number((await params).id));
  // Someone else's project, or no such project: the same 404 either way.
  if (!project) notFound();

  const [milestones, files, revisions, used] = await Promise.all([
    projectMilestonesFor(project.id),
    myFiles(me, project.id),
    myRevisions(me, project.id),
    revisionRoundsUsed(project.id),
  ]);
  const deliverables = files.filter((f) => f.kind === "deliverable");
  const currentIndex = stages.indexOf(project.status);
  const steps = stages.map((stage, i) => {
    const m = milestones.find((x) => x.stage === stage);
    return {
      stage,
      label: stageLabels[stage],
      dueDate: m?.dueDate ?? null,
      completedAt: m?.completedAt?.toISOString() ?? null,
      current: i === currentIndex && !m?.completedAt,
    };
  });

  return (
    <div>
      <PageHeader
        title={project.title}
        crumbs={[{ label: "Projects", href: "/dashboard/projects" }, { label: project.title }]}
        description={project.packageName ?? "Custom project"}
        action={<Pill tone={project.status === "live" ? "success" : "accent"}>{stageLabels[project.status]}</Pill>}
      />

      <div className="grid gap-5">
        <Panel title="Timeline">
          <Timeline projectId={project.id} steps={steps} />
          <dl className="mt-6 grid gap-5 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <ProgressBar value={project.progress} label="Progress" />
            </div>
            <div>
              <dt className="text-sm text-muted">Started</dt>
              <dd className="nums mt-1 font-medium">{formatDay(project.startDate)}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Launch planned</dt>
              <dd className="nums mt-1 font-medium">{formatDay(project.estLaunchDate)}</dd>
            </div>
          </dl>
        </Panel>

        <div className="grid gap-5 lg:grid-cols-2">
          <Panel title="Preview">
            {project.stagingUrl ? (
              <>
                <p className="text-base text-muted">
                  The site as it stands today, on a private address. It changes as we work, so check back.
                </p>
                <ButtonLink href={project.stagingUrl} target="_blank" rel="noreferrer" className="mt-5">
                  Open the preview <ArrowUpRight aria-hidden className="size-4" />
                </ButtonLink>
              </>
            ) : (
              <p className="text-base text-muted">
                We&apos;ll share a preview link here as soon as the first design is ready to look at.
              </p>
            )}
          </Panel>

          <Panel title="Deliverables">
            {deliverables.length === 0 ? (
              <p className="text-base text-muted">Designs, documents and links we share with you will appear here.</p>
            ) : (
              <ul className="-my-2 divide-y divide-line">
                {deliverables.map((f) => (
                  <li key={f.id} className="flex items-center gap-3 py-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-field bg-raised text-muted">
                      {f.pathname ? (
                        <FileText aria-hidden className="size-4" />
                      ) : (
                        <Link2 aria-hidden className="size-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <a
                        href={`/api/files/${f.id}`}
                        target={f.pathname ? undefined : "_blank"}
                        rel="noreferrer"
                        className="block truncate font-medium hover:underline"
                      >
                        {f.name}
                      </a>
                      <p className="text-sm text-muted">
                        {f.pathname ? `${typeLabel(f.contentType, f.name)}, ${formatBytes(f.size)}` : "Link"}
                        {", shared "}
                        <RelativeTime date={f.createdAt} />
                      </p>
                    </div>
                    {!f.pathname && <ExternalLink aria-hidden className="size-4 text-muted" />}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <RevisionSection
          projectId={project.id}
          clientId={me.id}
          rounds={project.revisionRounds}
          used={used}
          storage={{ mode: storageMode(), access: blobAccess() }}
          revisions={revisions.map((r) => ({
            id: r.id,
            description: r.description,
            status: r.status,
            screenshots: r.screenshots,
            createdAt: r.createdAt.toISOString(),
          }))}
        />
      </div>
    </div>
  );
}
