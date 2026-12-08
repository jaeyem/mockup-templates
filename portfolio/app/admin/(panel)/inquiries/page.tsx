import type { Metadata } from "next";
import Link from "next/link";
import { LocalTime } from "@/components/admin/local-time";
import { AdminPageHeader, EmptyState, NoDatabase, StatusBadge, statusLabels } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import { listInquiries } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";
import type { InquiryStatus } from "@/lib/db/schema";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Inquiries" };

const filters: (InquiryStatus | "all")[] = ["all", "new", "contacted", "won", "lost"];

export default async function InquiriesPage({ searchParams }: PageProps<"/admin/inquiries">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const params = await searchParams;
  const raw = typeof params.status === "string" ? params.status : "all";
  const status = (filters as string[]).includes(raw) ? (raw as InquiryStatus | "all") : "all";
  const rows = await listInquiries(status === "all" ? undefined : status);

  return (
    <>
      <AdminPageHeader title="Inquiries">Everything sent through the quote form, newest first.</AdminPageHeader>
      {params.deleted && (
        <p role="status" className="mb-6 rounded-control border-l-4 border-slate bg-paper px-4 py-3 text-base">
          Inquiry deleted.
        </p>
      )}

      <nav aria-label="Filter by status" className="mb-6 flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f}
            href={f === "all" ? "/admin/inquiries" : `/admin/inquiries?status=${f}`}
            aria-current={status === f ? "page" : undefined}
            className="rounded-full border-2 border-steel px-3 py-1 text-base font-semibold hover:border-ink aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-paper"
          >
            {f === "all" ? "All" : statusLabels[f]}
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <EmptyState
          title={status === "all" ? "No inquiries yet" : `Nothing marked ${statusLabels[status].toLowerCase()}`}
          text={
            status === "all"
              ? "Share your site and the quote form will start filling this inbox."
              : "Change an inquiry's status from its page to see it here."
          }
        />
      ) : (
        <ul className="divide-y divide-steel-light border-y border-steel-light">
          {rows.map((q) => (
            <li key={q.id}>
              <Link
                href={`/admin/inquiries/${q.id}`}
                className="grid gap-1 py-4 hover:bg-paper sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6 sm:px-2"
              >
                <span>
                  <span className={`block ${q.isRead ? "" : "font-bold"}`}>
                    {!q.isRead && (
                      <>
                        <span
                          aria-hidden
                          className="mr-2 inline-block size-2.5 rounded-full bg-signal-deep align-middle"
                        />
                        <span className="sr-only">Unread: </span>
                      </>
                    )}
                    {q.businessName} <span className="font-normal text-slate">from {q.name}</span>
                  </span>
                  <span className="block text-sm text-slate">
                    {q.needs.join(", ")}. Budget: {q.budgetRange}
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <StatusBadge status={q.status} />
                  <span className="text-sm text-slate">
                    <LocalTime iso={q.createdAt.toISOString()} />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
