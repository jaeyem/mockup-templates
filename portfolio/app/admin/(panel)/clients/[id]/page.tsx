import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LocalTime } from "@/components/admin/local-time";
import { AdminPageHeader, BackLink, NoDatabase, StatusBadge } from "@/components/admin/ui";
import { CarePlanControl, InvoiceActions, ResendInviteButton } from "@/components/admin/workspace/controls";
import { RelativeTime } from "@/components/dashboard/relative-time";
import { Panel, Pill, ProgressBar } from "@/components/dashboard/ui";
import { ButtonLink } from "@/components/ui/button";
import { activityLabel } from "@/lib/activity-labels";
import { requireAdminPage } from "@/lib/auth/session";
import { getClient, listActivity } from "@/lib/db/admin-workspace";
import { hasDatabase } from "@/lib/db/client";
import { formatDay, formatUsd } from "@/lib/format";
import { stageLabels } from "@/lib/stages";

export const instant = false;

export const metadata: Metadata = { title: "Client" };

const methodLabels: Record<string, string> = { credential: "Password", google: "Google" };

export default async function ClientPage({ params }: PageProps<"/admin/clients/[id]">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const { id } = await params;
  const data = await getClient(id);
  if (!data) notFound();
  const { client, projects, invoices, inquiries, carePlan, signInMethods, invitePending } = data;
  const activity = await listActivity({ userId: client.id, limit: 8 });

  return (
    <>
      <BackLink href="/admin/clients">All clients</BackLink>
      <AdminPageHeader
        title={client.businessName ?? client.name}
        action={
          <ButtonLink href={`/admin/invoices/new?client=${client.id}`} variant="secondary">
            New invoice
          </ButtonLink>
        }
      >
        {client.businessName ? `${client.name}, ` : ""}
        <a
          href={`mailto:${client.email}`}
          className="underline decoration-line-strong underline-offset-4 hover:decoration-accent"
        >
          {client.email}
        </a>
      </AdminPageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Panel title="Projects">
            {projects.length === 0 ? (
              <p className="text-base text-muted">No projects. Start one from their inquiry when it&apos;s won.</p>
            ) : (
              <ul className="space-y-5">
                {projects.map((p) => (
                  <li key={p.id}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <Link
                        href={`/admin/client-projects/${p.id}`}
                        className="text-lg font-medium underline-offset-4 hover:underline"
                      >
                        {p.title}
                      </Link>
                      <Pill tone={p.status === "live" ? "success" : "accent"}>{stageLabels[p.status]}</Pill>
                    </div>
                    <p className="mt-0.5 text-sm text-muted">
                      {p.packageName ? `${p.packageName} package` : "Custom project"}
                      {p.estLaunchDate ? `, launching around ${formatDay(p.estLaunchDate)}` : ""}
                    </p>
                    <div className="mt-3">
                      <ProgressBar value={p.progress} label="Progress" />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Invoices">
            {invoices.length === 0 ? (
              <p className="text-base text-muted">No invoices yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {invoices.map((i) => (
                  <li key={i.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                    <a
                      href={`/admin/invoices/${i.id}/pdf`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium tabular-nums underline-offset-4 hover:underline"
                    >
                      {i.number}
                    </a>
                    <span className="tabular-nums">{formatUsd(i.amountCents)}</span>
                    <Pill
                      tone={
                        i.displayStatus === "Paid"
                          ? "success"
                          : i.displayStatus === "Overdue"
                            ? "danger"
                            : i.displayStatus === "Void"
                              ? "neutral"
                              : "fg"
                      }
                    >
                      {i.displayStatus}
                    </Pill>
                    <span className="text-sm text-muted">Due {formatDay(i.dueDate)}</span>
                    <span className="ml-auto">
                      <InvoiceActions id={i.id} number={i.number} status={i.status} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Inquiries">
            {inquiries.length === 0 ? (
              <p className="text-base text-muted">No contact-form messages linked to this account.</p>
            ) : (
              <ul className="divide-y divide-line">
                {inquiries.map((q) => (
                  <li key={q.id} className="flex flex-wrap items-center gap-3 py-3">
                    <Link
                      href={`/admin/inquiries/${q.id}`}
                      className="min-w-0 flex-1 truncate underline-offset-4 hover:underline"
                    >
                      {q.message}
                    </Link>
                    <StatusBadge status={q.status} />
                    <span className="text-sm text-muted">
                      <LocalTime iso={q.createdAt.toISOString()} withTime={false} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Account">
            <dl className="space-y-3 text-base">
              <div>
                <dt className="text-sm text-muted">Signs in with</dt>
                <dd>
                  {signInMethods.length
                    ? signInMethods.map((m) => methodLabels[m] ?? m).join(" and ")
                    : "Not set up yet"}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Two-factor</dt>
                <dd>{client.twoFactorEnabled ? "On" : "Off"}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Joined</dt>
                <dd>
                  <LocalTime iso={client.createdAt.toISOString()} withTime={false} />
                </dd>
              </div>
            </dl>
            {invitePending && (
              <div className="mt-5 border-t border-line pt-4">
                <p className="mb-3 text-sm text-muted">They haven&apos;t set a password yet.</p>
                <ResendInviteButton clientId={client.id} />
              </div>
            )}
          </Panel>

          <Panel title="Care plan">
            <CarePlanControl
              clientId={client.id}
              isActive={carePlan?.isActive ?? false}
              renewsAt={carePlan?.renewsAt ?? ""}
            />
          </Panel>

          <Panel
            title="Recent activity"
            action={
              <Link href={`/admin/activity?user=${client.id}`} className="text-sm underline underline-offset-4">
                All
              </Link>
            }
          >
            {activity.length === 0 ? (
              <p className="text-base text-muted">Nothing yet.</p>
            ) : (
              <ul className="space-y-2.5 text-sm">
                {activity.map(({ entry }) => (
                  <li key={entry.id} className="flex justify-between gap-3">
                    <span>{activityLabel(entry.action)}</span>
                    <span className="shrink-0 text-muted">
                      <RelativeTime date={entry.createdAt} />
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
