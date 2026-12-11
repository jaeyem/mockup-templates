import { ArrowUpRight, FileUp, MessageSquare, PencilRuler } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RelativeTime } from "@/components/dashboard/relative-time";
import { PageSkeleton } from "@/components/dashboard/skeletons";
import { Empty, Panel, Pill, ProgressBar } from "@/components/dashboard/ui";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { requireClient } from "@/lib/auth/session";
import {
  inquiryStatusForClient,
  myInquiries,
  myInvoices,
  myLatestMessages,
  myProjects,
  projectMilestonesFor,
  stageLabels,
  stages,
} from "@/lib/db/workspace";
import { firstName, formatDay, formatUsd } from "@/lib/format";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Overview searchParams={searchParams} />
    </Suspense>
  );
}

async function Overview({ searchParams }: { searchParams: PageProps<"/dashboard">["searchParams"] }) {
  const me = await requireClient();
  const [params, projects, messages, invoices, inquiries] = await Promise.all([
    searchParams,
    myProjects(me),
    myLatestMessages(me),
    myInvoices(me),
    myInquiries(me),
  ]);
  const welcome = params.welcome === "1";
  const project = projects.find((p) => p.status !== "live") ?? projects[0] ?? null;
  const milestones = project ? await projectMilestonesFor(project.id) : [];
  const next = milestones.find((m) => !m.completedAt && stages.indexOf(m.stage) >= stages.indexOf(project!.status));
  const unpaid = invoices.filter((i) => i.displayStatus === "Due" || i.displayStatus === "Overdue");

  return (
    <div>
      <div className="mb-8">
        <h1 className="type-heading text-[clamp(2rem,1.5rem+1.6vw,2.75rem)]">
          {welcome ? `Welcome, ${firstName(me.name)}` : `Hi, ${firstName(me.name)}`}
        </h1>
        <p className="mt-2 text-base text-muted">
          {welcome
            ? "Your account is ready. Everything about your project will appear here."
            : project
              ? "Here's where your project stands."
              : "Your dashboard is ready for when we start working together."}
        </p>
      </div>

      {project ? (
        <div className="grid gap-5 lg:grid-cols-3">
          <Panel
            className="lg:col-span-2"
            title="Current project"
            action={<Pill tone="accent">{stageLabels[project.status]}</Pill>}
          >
            <h2 className="type-heading text-2xl">{project.title}</h2>
            <p className="mt-1 text-base text-muted">
              {project.packageName ? `${project.packageName} package` : "Custom project"}
              {project.estLaunchDate && (
                <>
                  , launching around <span className="whitespace-nowrap">{formatDay(project.estLaunchDate)}</span>
                </>
              )}
            </p>
            <div className="mt-6">
              <ProgressBar value={project.progress} label="Progress" />
            </div>
            <dl className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-muted">Next milestone</dt>
                <dd className="mt-1 font-medium">
                  {next ? (
                    <>
                      {stageLabels[next.stage]}
                      {next.dueDate && (
                        <span className="block text-sm font-normal text-muted">Due {formatDay(next.dueDate)}</span>
                      )}
                    </>
                  ) : project.status === "live" ? (
                    "Your site is live"
                  ) : (
                    "We'll set dates at the kickoff call"
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Preview</dt>
                <dd className="mt-1 font-medium">
                  {project.stagingUrl ? (
                    <a
                      href={project.stagingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 underline decoration-line-strong underline-offset-[6px] hover:decoration-accent"
                    >
                      Open the work in progress <ArrowUpRight aria-hidden className="size-4" />
                    </a>
                  ) : (
                    <span className="text-muted">Shared once the first design is ready</span>
                  )}
                </dd>
              </div>
            </dl>
            <div className="mt-6">
              <ButtonLink href={`/dashboard/projects/${project.id}`} variant="secondary">
                Open project
              </ButtonLink>
            </div>
          </Panel>

          <Panel title="Quick actions">
            <ul className="-my-1 space-y-1">
              {[
                { href: `/dashboard/projects/${project.id}#feedback`, label: "Send feedback", icon: PencilRuler },
                { href: "/dashboard/files", label: "Upload files", icon: FileUp },
                { href: `/dashboard/messages/${project.id}`, label: "Message us", icon: MessageSquare },
              ].map((a) => (
                <li key={a.label}>
                  <Link
                    href={a.href}
                    className="-mx-2 flex h-12 items-center gap-3 rounded-field px-2 text-base font-medium transition-colors hover:bg-raised"
                  >
                    <span className="grid size-8 place-items-center rounded-full bg-raised text-accent">
                      <a.icon aria-hidden strokeWidth={1.75} className="size-4" />
                    </span>
                    {a.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel
            className="lg:col-span-2"
            title="Latest messages"
            action={
              <TextLink href={`/dashboard/messages/${project.id}`} className="text-sm">
                All messages
              </TextLink>
            }
          >
            {messages.length === 0 ? (
              <p className="text-base text-muted">No messages yet. Questions about the project? Message us any time.</p>
            ) : (
              <ul className="-my-2 divide-y divide-line">
                {messages.map((msg) => (
                  <li key={msg.id}>
                    <Link href={`/dashboard/messages/${msg.projectId}`} className="flex gap-3 py-3">
                      <span className="w-20 shrink-0 text-sm font-medium">{msg.fromTeam ? "StudioVertix" : "You"}</span>
                      <span className="line-clamp-1 min-w-0 flex-1 text-base text-muted">
                        {msg.body || "Sent an attachment"}
                      </span>
                      {msg.fromTeam && !msg.readAt && <Pill tone="accent">New</Pill>}
                      <RelativeTime date={msg.createdAt} className="shrink-0 text-sm text-muted" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel
            title="Invoices to pay"
            action={
              <TextLink href="/dashboard/invoices" className="text-sm">
                All invoices
              </TextLink>
            }
          >
            {unpaid.length === 0 ? (
              <p className="text-base text-muted">You&apos;re all paid up.</p>
            ) : (
              <ul className="-my-2 divide-y divide-line">
                {unpaid.map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <p className="nums font-medium">{formatUsd(i.amountCents)}</p>
                      <p className="text-sm text-muted">Due {formatDay(i.dueDate)}</p>
                    </div>
                    <Pill tone={i.displayStatus === "Overdue" ? "danger" : "accent"}>{i.displayStatus}</Pill>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Empty
              title="No project yet"
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  <ButtonLink href="/contact">Start a project</ButtonLink>
                  <ButtonLink href="/templates" variant="secondary">
                    Browse templates
                  </ButtonLink>
                </div>
              }
            >
              When we start working together, your timeline, a preview of the site as we build it, files, messages and
              invoices all appear here.
            </Empty>
          </div>
          <Panel title="Your requests">
            {inquiries.length === 0 ? (
              <p className="text-base text-muted">
                Requests you send through the contact form with this email show up here, with where they stand.
              </p>
            ) : (
              <ul className="-my-2 divide-y divide-line">
                {inquiries.map((q) => (
                  <li key={q.id} className="py-3">
                    <div className="flex items-center justify-between gap-3">
                      <RelativeTime date={q.createdAt} className="text-sm text-muted" />
                      <Pill tone={q.status === "won" ? "success" : q.status === "lost" ? "neutral" : "accent"}>
                        {inquiryStatusForClient[q.status]}
                      </Pill>
                    </div>
                    <p className="mt-1 line-clamp-2 text-base">{q.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
}
