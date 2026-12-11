import type { Metadata } from "next";
import Link from "next/link";
import { LocalTime } from "@/components/admin/local-time";
import { AdminPageHeader, adminInput, EmptyState, NoDatabase } from "@/components/admin/ui";
import { activityLabel } from "@/lib/activity-labels";
import { requireAdminPage } from "@/lib/auth/session";
import { activityActions, listActivity } from "@/lib/db/admin-workspace";
import { hasDatabase } from "@/lib/db/client";
import { describeDevice } from "@/lib/user-agent";
import { cn } from "@/lib/utils";

export const instant = false;

export const metadata: Metadata = { title: "Activity" };

const alarming = new Set(["sign_in_failed", "two_factor_disabled", "account_deleted", "role_changed"]);

export default async function ActivityPage({ searchParams }: PageProps<"/admin/activity">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const params = await searchParams;
  const action = typeof params.action === "string" ? params.action.slice(0, 60) : "";
  const userId = typeof params.user === "string" ? params.user.slice(0, 100) : "";
  const [entries, actions] = await Promise.all([
    listActivity({ action: action || undefined, userId: userId || undefined }),
    activityActions(),
  ]);

  return (
    <>
      <AdminPageHeader title="Activity">
        Sign-ins, failed attempts and account changes, newest first. Kept for 12 months. Internet addresses are stored
        scrambled.
      </AdminPageHeader>
      <form action="/admin/activity" className="mb-6 flex flex-wrap items-end gap-3">
        <label className="block text-sm font-medium">
          Show
          <select name="action" defaultValue={action} className={`${adminInput} mt-1 w-auto`}>
            <option value="">Everything</option>
            {actions.map((a) => (
              <option key={a} value={a}>
                {activityLabel(a)}
              </option>
            ))}
          </select>
        </label>
        {userId && <input type="hidden" name="user" value={userId} />}
        <button type="submit" className="h-11 rounded-full border border-line-strong px-4 text-base hover:border-fg">
          Filter
        </button>
        {(action || userId) && (
          <Link
            href="/admin/activity"
            className="pb-2.5 text-base text-muted underline underline-offset-4 hover:text-fg"
          >
            Clear
          </Link>
        )}
      </form>
      {entries.length === 0 ? (
        <EmptyState title="Nothing logged" text="Sign-ins and account changes appear here as they happen." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] text-left text-base">
            <thead className="border-b border-line text-sm text-muted">
              <tr>
                <th scope="col" className="py-2.5 pr-4 font-medium">
                  When
                </th>
                <th scope="col" className="py-2.5 pr-4 font-medium">
                  What
                </th>
                <th scope="col" className="py-2.5 pr-4 font-medium">
                  Account
                </th>
                <th scope="col" className="py-2.5 font-medium">
                  Device
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {entries.map(({ entry, email }) => (
                <tr key={entry.id}>
                  <td className="py-2.5 pr-4 text-sm whitespace-nowrap text-muted">
                    <LocalTime iso={entry.createdAt.toISOString()} />
                  </td>
                  <td className={cn("py-2.5 pr-4", alarming.has(entry.action) && "font-medium text-danger")}>
                    {activityLabel(entry.action)}
                    {typeof entry.detail.method === "string" && (
                      <span className="text-sm text-muted"> with {entry.detail.method}</span>
                    )}
                  </td>
                  <td className="py-2.5 pr-4 text-sm">
                    {entry.userId && email ? (
                      <Link
                        href={`/admin/activity?user=${entry.userId}`}
                        className="underline-offset-4 hover:underline"
                      >
                        {email}
                      </Link>
                    ) : entry.userId ? (
                      <span className="text-muted">Deleted account</span>
                    ) : (
                      <span className="text-muted">Unknown email</span>
                    )}
                  </td>
                  <td className="py-2.5 text-sm text-muted">
                    {entry.userAgent ? describeDevice(entry.userAgent) : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
