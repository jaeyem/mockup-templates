import type { Metadata } from "next";
import Link from "next/link";
import { LocalTime } from "@/components/admin/local-time";
import { AdminPageHeader, EmptyState, NoDatabase, StatusBadge, statusLabels } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth/session";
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
        <p role="status" className="mb-6 rounded-field border-l-4 border-muted bg-surface px-4 py-3 text-base">
          Inquiry deleted.
        </p>
      )}

      <nav aria-label="Filter by status" className="mb-6 flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f}
            href={f === "all" ? "/admin/inquiries" : `/admin/inquiries?status=${f}`}
            aria-current={status === f ? "page" : undefined}
            className="rounded-full border border-line-strong px-3.5 py-1.5 text-base transition-colors duration-150 hover:border-fg aria-[current=page]:border-fg aria-[current=page]:bg-fg aria-[current=page]:text-canvas"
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
        <ul className="divide-y divide-line border-y border-line">
          {rows.map((q) => (
            <li key={q.id}>
              <Link
                href={`/admin/inquiries/${q.id}`}
                className="grid gap-1 py-4 hover:bg-raised sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6 sm:px-2"
              >
                <span>
                  <span className={`block ${q.isRead ? "" : "font-semibold"}`}>
                    {!q.isRead && (
                      <>
                        <span aria-hidden className="mr-2 inline-block size-2.5 rounded-full bg-accent align-middle" />
                        <span className="sr-only">Unread: </span>
                      </>
                    )}
                    {q.businessName ?? q.name}
                    {q.businessName && <span className="font-normal text-muted"> from {q.name}</span>}
                  </span>
                  <span className="mt-0.5 line-clamp-1 block text-sm text-muted">
                    {[q.templateName && `Template: ${q.templateName}`, q.packageName, q.message]
                      .filter(Boolean)
                      .join(". ")}
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <StatusBadge status={q.status} />
                  <span className="text-sm text-muted">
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
