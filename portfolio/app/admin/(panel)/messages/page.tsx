import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader, EmptyState, NoDatabase } from "@/components/admin/ui";
import { FilterLinks } from "@/components/admin/workspace/filter-links";
import { RelativeTime } from "@/components/dashboard/relative-time";
import { Pill } from "@/components/dashboard/ui";
import { requireAdminPage } from "@/lib/auth/session";
import { listThreads } from "@/lib/db/admin-workspace";
import { hasDatabase } from "@/lib/db/client";
import { cn } from "@/lib/utils";

export const instant = false;

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesInbox({ searchParams }: PageProps<"/admin/messages">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const params = await searchParams;
  const filter = params.filter === "unread" ? "unread" : "all";
  const threads = await listThreads(filter);

  return (
    <>
      <AdminPageHeader title="Messages">
        One conversation per client project. Replies are emailed to the client.
      </AdminPageHeader>
      <FilterLinks
        label="Filter conversations"
        current={filter}
        options={[
          { value: "all", label: "All", href: "/admin/messages" },
          { value: "unread", label: "Unread", href: "/admin/messages?filter=unread" },
        ]}
      />
      {threads.length === 0 ? (
        <EmptyState
          title={filter === "unread" ? "You're all caught up" : "No conversations yet"}
          text={
            filter === "unread"
              ? "New client messages show up here."
              : "Each client project gets a conversation when it starts."
          }
        />
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {threads.map((t) => (
            <li key={t.id}>
              <Link
                href={`/admin/messages/${t.id}`}
                className="flex items-start gap-4 px-2 py-4 transition-colors hover:bg-surface"
              >
                <span
                  aria-hidden
                  className={cn("mt-2 size-2 shrink-0 rounded-full", t.unread ? "bg-accent" : "bg-transparent")}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-3">
                    <span className={cn("text-base", t.unread ? "font-semibold" : "font-medium")}>
                      {t.businessName ?? t.clientName}
                    </span>
                    <span className="text-sm text-muted">{t.title}</span>
                  </span>
                  <span className="mt-0.5 block truncate text-base text-muted">
                    {t.latest
                      ? `${t.latest.fromTeam ? "You: " : ""}${t.latest.body || `${t.latest.attachments.length} attachment${t.latest.attachments.length === 1 ? "" : "s"}`}`
                      : "No messages yet"}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1 text-sm text-muted">
                  {t.latest && <RelativeTime date={t.latest.createdAt} />}
                  {t.unread > 0 && <Pill tone="accent">{t.unread} new</Pill>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
