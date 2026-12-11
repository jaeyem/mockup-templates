import type { Metadata } from "next";
import { AdminPageHeader, BackLink, EmptyState, NoDatabase } from "@/components/admin/ui";
import { InvoiceForm } from "@/components/admin/workspace/invoice-form";
import { ButtonLink } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/session";
import { clientOptions, projectOptions } from "@/lib/db/admin-workspace";
import { hasDatabase } from "@/lib/db/client";

export const instant = false;

export const metadata: Metadata = { title: "New invoice" };

export default async function NewInvoicePage({ searchParams }: PageProps<"/admin/invoices/new">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const params = await searchParams;
  const [clients, projects] = await Promise.all([clientOptions(), projectOptions()]);
  const requested = typeof params.client === "string" ? params.client : undefined;

  return (
    <>
      <BackLink href="/admin/invoices">All invoices</BackLink>
      <AdminPageHeader title="New invoice">
        The number is added when you create it, like SV-{new Date().getUTCFullYear()}-0001.
      </AdminPageHeader>
      {clients.length === 0 ? (
        <EmptyState
          title="No clients yet"
          text="Invoices go to a client's account. Start a project from a won inquiry first."
          action={<ButtonLink href="/admin/inquiries">Open inquiries</ButtonLink>}
        />
      ) : (
        <InvoiceForm
          clients={clients}
          projects={projects}
          defaultClientId={clients.some((c) => c.id === requested) ? requested : undefined}
        />
      )}
    </>
  );
}
