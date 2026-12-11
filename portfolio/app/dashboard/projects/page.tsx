import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ListSkeleton } from "@/components/dashboard/skeletons";
import { Empty, PageHeader, Pill, ProgressBar } from "@/components/dashboard/ui";
import { ButtonLink } from "@/components/ui/button";
import { requireClient } from "@/lib/auth/session";
import { myProjects, stageLabels } from "@/lib/db/workspace";
import { formatDay } from "@/lib/format";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <Suspense fallback={<ListSkeleton rows={2} />}>
      <Projects />
    </Suspense>
  );
}

async function Projects() {
  const me = await requireClient();
  const projects = await myProjects(me);
  return (
    <div>
      <PageHeader title="Projects" description="Every site we're building or have built with you." />
      {projects.length === 0 ? (
        <Empty title="No projects yet" action={<ButtonLink href="/dashboard/start">Start a project</ButtonLink>}>
          Once we agree on a quote, your project appears here with its timeline, a preview link and everything we share.
        </Empty>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {projects.map((p) => (
            <li key={p.id}>
              <Link
                href={`/dashboard/projects/${p.id}`}
                className="block rounded-card border border-line bg-surface p-5 transition-colors hover:border-line-strong"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-xl font-semibold">{p.title}</h2>
                    <p className="mt-0.5 text-base text-muted">{p.packageName ?? "Custom project"}</p>
                  </div>
                  <Pill tone={p.status === "live" ? "success" : "accent"}>{stageLabels[p.status]}</Pill>
                </div>
                <div className="mt-5">
                  <ProgressBar
                    value={p.progress}
                    label={p.estLaunchDate ? `Launch planned ${formatDay(p.estLaunchDate)}` : "Progress"}
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
