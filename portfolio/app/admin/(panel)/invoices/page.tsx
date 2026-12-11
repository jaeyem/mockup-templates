import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader, EmptyState, NoDatabase } from "@/components/admin/ui";
import { InvoiceActions } from "@/components/admin/workspace/controls";
import { FilterLinks } from "@/components/admin/workspace/filter-links";
import { Pill } from "@/components/dashboard/ui";
import { ButtonLink } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/session";
import { listInvoices } from "@/lib/db/admin-workspace";
import { hasDatabase } from "@/lib/db/client";
import { formatDay, formatUsd } from "@/lib/format";

export const instant = false;

export const metadata: Metadata = { title: "Invoices" };

const filters = [
  { value: "all", label: "All" },
  { value: "due", label: "Unpaid" },
  { value: "overdue", label: "Overdue" },
  { value: "paid", label: "Paid" },
  { value: "void", label: "Void" },
] as const;

type Filter = (typeof filters)[number]["value"];

export default async function InvoicesPage({ searchParams }: PageProps<"/admin/invoices">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const params = await searchParams;
  const raw = typeof params.status === "string" ? params.status : "all";
  const status: Filter = filters.some((f) => f.value === raw) ? (raw as Filter) : "all";
  const rows = await listInvoices(status);
  const outstanding = rows.filter((r) => r.status === "due").reduce((sum, r) => sum + r.amountCents, 0);

  return (
    <>
      <AdminPageHeader title="Invoices" action={<ButtonLink href="/admin/invoices/new">New invoice</ButtonLink>}>
        In US dollars. Clients see theirs in the dashboard and get an email for each one.
      </AdminPageHeader>
      <FilterLinks
        label="Filter by status"
        current={status}
        options={filters.map((f) => ({
          value: f.value,
          label: f.label,
          href: f.value === "all" ? "/admin/invoices" : `/admin/invoices?status=${f.value}`,
        }))}
      />
      {rows.length === 0 ? (
        <EmptyState
          title={status === "all" ? "No invoices yet" : "Nothing here"}
          text={
            status === "all"
              ? "Create one for a client, and they'll see it in their dashboard."
              : "No invoices have this status."
          }
          action={status === "all" ? <ButtonLink href="/admin/invoices/new">New invoice</ButtonLink> : undefined}
        />
      ) : (
        <>
          {outstanding > 0 && (
            <p className="mb-4 text-base">
              Unpaid in this list: <strong className="tabular-nums">{formatUsd(outstanding)}</strong>
            </p>
          )}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] text-left text-base">
              <thead className="border-b border-line text-sm text-muted">
                <tr>
                  <th scope="col" className="py-2.5 pr-4 font-medium">
                    Invoice
                  </th>
                  <th scope="col" className="py-2.5 pr-4 font-medium">
                    Billed to
                  </th>
                  <th scope="col" className="py-2.5 pr-4 text-right font-medium">
                    Amount
                  </th>
                  <th scope="col" className="py-2.5 pr-4 font-medium">
                    Status
                  </th>
                  <th scope="col" className="py-2.5 pr-4 font-medium">
                    Due
                  </th>
                  <th scope="col" className="py-2.5 font-medium">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((i) => (
                  <tr key={i.id}>
                    <td className="py-3 pr-4">
                      <a
                        href={`/admin/invoices/${i.id}/pdf`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium tabular-nums underline-offset-4 hover:underline"
                      >
                        {i.number}
                      </a>
                      {i.projectTitle && <p className="text-sm text-muted">{i.projectTitle}</p>}
                    </td>
                    <td className="py-3 pr-4">
                      {i.clientId ? (
                        <Link href={`/admin/clients/${i.clientId}`} className="underline-offset-4 hover:underline">
                          {i.billedBusiness ?? i.billedName}
                        </Link>
                      ) : (
                        <span>
                          {i.billedBusiness ?? i.billedName}{" "}
                          <span className="text-sm text-muted">(account deleted)</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-right tabular-nums">{formatUsd(i.amountCents)}</td>
                    <td className="py-3 pr-4">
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
                    </td>
                    <td className="py-3 pr-4 text-sm text-muted">{formatDay(i.dueDate)}</td>
                    <td className="py-3">
                      <InvoiceActions id={i.id} number={i.number} status={i.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
