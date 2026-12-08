import Link from "next/link";
import { LocalTime } from "@/components/admin/local-time";
import { AdminPageHeader, EmptyState, NoDatabase, StatusBadge } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import { getDashboardCounts, listInquiries } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export default async function AdminOverview() {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const [counts, recent] = await Promise.all([getDashboardCounts(), listInquiries()]);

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
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {tiles.map((t) => (
          <li key={t.label}>
            <Link
              href={t.href}
              className="block rounded-control border-2 border-steel-light bg-paper p-4 hover:border-ink"
            >
              <span className="type-display block text-4xl">{t.value}</span>
              <span className="mt-1 block text-base text-slate">{t.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="type-heading mt-12 text-3xl">Latest inquiries</h2>
      <div className="mt-4">
        {recent.length === 0 ? (
          <EmptyState
            title="No inquiries yet"
            text="When someone sends the quote form, it shows up here and in your email."
          />
        ) : (
          <ul className="divide-y divide-steel-light border-y border-steel-light">
            {recent.slice(0, 5).map((q) => (
              <li key={q.id}>
                <Link
                  href={`/admin/inquiries/${q.id}`}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 hover:bg-paper"
                >
                  <span
                    aria-hidden
                    className={`size-2.5 rounded-full ${q.isRead ? "bg-transparent" : "bg-signal-deep"}`}
                  />
                  {!q.isRead && <span className="sr-only">Unread:</span>}
                  <span className={`flex-1 ${q.isRead ? "" : "font-semibold"}`}>
                    {q.businessName} <span className="font-normal text-slate">from {q.name}</span>
                  </span>
                  <StatusBadge status={q.status} />
                  <span className="text-sm text-slate">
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
