import Link from "next/link";
import { LocalTime } from "@/components/admin/local-time";
import { AdminPageHeader, EmptyState, NoDatabase, StatusBadge } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth/session";
import { getDashboardCounts, listInquiries } from "@/lib/db/admin-queries";
import { listInvoices, openRequests, unreadClientMessageCount } from "@/lib/db/admin-workspace";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export default async function AdminOverview() {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const [counts, recent, unreadMessages, requests, overdue] = await Promise.all([
    getDashboardCounts(),
    listInquiries(),
    unreadClientMessageCount(),
    openRequests(),
    listInvoices("overdue"),
  ]);
  const attention = [
    unreadMessages > 0 && {
      href: "/admin/messages?filter=unread",
      text: `${unreadMessages} unread client message${unreadMessages === 1 ? "" : "s"}`,
    },
    requests.length > 0 && {
      href: requests[0].request.projectId
        ? `/admin/client-projects/${requests[0].request.projectId}`
        : "/admin/clients",
      text: `${requests.length} open change request${requests.length === 1 ? "" : "s"}${requests.length === 1 ? `, from ${requests[0].clientName}` : ""}`,
    },
    overdue.length > 0 && {
      href: "/admin/invoices?status=overdue",
      text: `${overdue.length} overdue invoice${overdue.length === 1 ? "" : "s"}`,
    },
  ].filter(Boolean) as { href: string; text: string }[];

  const tiles = [
    { label: "Unread inquiries", value: counts.unread, href: "/admin/inquiries" },
    { label: "New", value: counts.status.new ?? 0, href: "/admin/inquiries?status=new" },
    { label: "Contacted", value: counts.status.contacted ?? 0, href: "/admin/inquiries?status=contacted" },
    { label: "Won", value: counts.status.won ?? 0, href: "/admin/inquiries?status=won" },
    { label: "Projects", value: counts.projects, href: "/admin/projects" },
  ];

  return (
    <>
      <AdminPageHeader title="Overview" />
      {attention.length > 0 && (
        <section aria-labelledby="attention" className="mb-8 rounded-card border border-accent/40 bg-surface p-5">
          <h2 id="attention" className="text-lg font-medium">
            Needs attention
          </h2>
          <ul className="mt-2 space-y-1.5">
            {attention.map((a) => (
              <li key={a.href}>
                <Link
                  href={a.href}
                  className="text-base underline decoration-line-strong underline-offset-4 hover:decoration-accent"
                >
                  {a.text}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {tiles.map((t) => (
          <li key={t.label}>
            <Link
              href={t.href}
              className="block rounded-card border border-line bg-surface p-5 transition-colors duration-150 hover:border-line-strong"
            >
              <span className="nums block text-4xl font-semibold">{t.value}</span>
              <span className="mt-1 block text-base text-muted">{t.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-2xl font-medium">Latest inquiries</h2>
      <div className="mt-4">
        {recent.length === 0 ? (
          <EmptyState
            title="No inquiries yet"
            text="When a client sends a project request from their dashboard, it shows up here and in your email."
          />
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {recent.slice(0, 5).map((q) => (
              <li key={q.id}>
                <Link
                  href={`/admin/inquiries/${q.id}`}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 hover:bg-raised"
                >
                  <span aria-hidden className={`size-2.5 rounded-full ${q.isRead ? "bg-transparent" : "bg-accent"}`} />
                  {!q.isRead && <span className="sr-only">Unread:</span>}
                  <span className={`flex-1 ${q.isRead ? "" : "font-semibold"}`}>
                    {q.businessName ?? q.name}
                    {q.businessName && <span className="font-normal text-muted"> from {q.name}</span>}
                  </span>
                  <StatusBadge status={q.status} />
                  <span className="text-sm text-muted">
                    <LocalTime iso={q.createdAt.toISOString()} withTime={false} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
