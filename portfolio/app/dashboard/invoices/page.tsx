import type { Metadata } from "next";
import { Suspense } from "react";
import { InvoiceList } from "@/components/dashboard/invoice-list";
import { ListSkeleton } from "@/components/dashboard/skeletons";
import { Empty, PageHeader } from "@/components/dashboard/ui";
import { requireClient } from "@/lib/auth/session";
import { myInvoices } from "@/lib/db/workspace";
import { formatUsd } from "@/lib/format";
import { paymentsEnabled } from "@/lib/payments";

export const metadata: Metadata = { title: "Invoices" };

export default function InvoicesPage() {
  return (
    <Suspense fallback={<ListSkeleton rows={4} />}>
      <Invoices />
    </Suspense>
  );
}

async function Invoices() {
  const me = await requireClient();
  const invoices = await myInvoices(me);
  const owed = invoices.filter((i) => i.displayStatus === "Due" || i.displayStatus === "Overdue");
  const total = owed.reduce((sum, i) => sum + i.amountCents, 0);
  return (
    <div>
      <PageHeader
        title="Invoices"
        description={
          owed.length
            ? `${formatUsd(total)} to pay across ${owed.length} invoice${owed.length === 1 ? "" : "s"}. Amounts are in US dollars.`
            : "Amounts are in US dollars. Download any invoice as a PDF."
        }
      />
      {invoices.length === 0 ? (
        <Empty title="No invoices yet">
          When we send an invoice (half to start, half before launch), it appears here with its due date and a PDF.
        </Empty>
      ) : (
        <InvoiceList
          payments={paymentsEnabled()}
          invoices={invoices.map((i) => ({
            id: i.id,
            number: i.number,
            description: i.items.map((x) => x.description).join(", "),
            amountCents: i.amountCents,
            issuedAt: i.issuedAt,
            dueDate: i.dueDate,
            status: i.displayStatus,
          }))}
        />
      )}
    </div>
  );
}
