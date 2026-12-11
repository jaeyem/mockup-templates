import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader, adminInput, EmptyState, NoDatabase } from "@/components/admin/ui";
import { RelativeTime } from "@/components/dashboard/relative-time";
import { Pill } from "@/components/dashboard/ui";
import { requireAdminPage } from "@/lib/auth/session";
import { listClients } from "@/lib/db/admin-workspace";
import { hasDatabase } from "@/lib/db/client";

export const instant = false;

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage({ searchParams }: PageProps<"/admin/clients">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.slice(0, 100) : "";
  const clients = await listClients(q);

  return (
    <>
      <AdminPageHeader title="Clients">
        Everyone with an account. Start a project from a won inquiry to invite someone new.
      </AdminPageHeader>

      <form role="search" action="/admin/clients" className="mb-6 flex max-w-md gap-2">
        <label htmlFor="client-search" className="sr-only">
          Search clients
        </label>
        <input
          id="client-search"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Name, email or business"
          className={adminInput}
        />
        <button type="submit" className="rounded-full border border-line-strong px-4 text-base hover:border-fg">
          Search
        </button>
      </form>

      {clients.length === 0 ? (
        <EmptyState
          title={q ? "No clients match" : "No clients yet"}
          text={
            q
              ? "Try part of their name or email."
              : "Clients appear here when they sign up, or when you start a project from an inquiry."
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-base">
            <thead className="border-b border-line text-sm text-muted">
              <tr>
                <th scope="col" className="py-2.5 pr-4 font-medium">
                  Client
                </th>
                <th scope="col" className="py-2.5 pr-4 font-medium">
                  Projects
                </th>
                <th scope="col" className="py-2.5 pr-4 font-medium">
                  Needs attention
                </th>
                <th scope="col" className="py-2.5 font-medium">
                  Last active
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {clients.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 pr-4">
                    <Link href={`/admin/clients/${c.id}`} className="font-medium underline-offset-4 hover:underline">
                      {c.businessName ?? c.name}
                    </Link>
                    <p className="text-sm text-muted">{c.businessName ? `${c.name}, ${c.email}` : c.email}</p>
                  </td>
                  <td className="py-3 pr-4 tabular-nums">{c.projects}</td>
                  <td className="py-3 pr-4">
                    <span className="flex flex-wrap gap-1.5">
                      {c.unread > 0 && <Pill tone="accent">{c.unread} unread</Pill>}
                      {c.unpaid > 0 && <Pill tone="fg">{c.unpaid} unpaid</Pill>}
                      {!c.emailVerified && <Pill tone="neutral">Email not confirmed</Pill>}
                    </span>
                  </td>
                  <td className="py-3 text-sm text-muted">
                    {c.lastActiveAt ? <RelativeTime date={c.lastActiveAt} /> : "Not yet"}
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
