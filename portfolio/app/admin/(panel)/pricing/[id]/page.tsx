import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/delete-button";
import { PricingForm } from "@/components/admin/pricing-form";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { deletePackage } from "@/lib/actions/pricing";
import { requireAdminPage } from "@/lib/auth/session";
import { getPackageById } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Edit package" };

export default async function EditPricingFormPage({ params }: PageProps<"/admin/pricing/[id]">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const row = await getPackageById(id);
  if (!row) notFound();
  return (
    <>
      <BackLink href="/admin/pricing">All packages</BackLink>
      <AdminPageHeader
        title={row.name}
        action={<DeleteButton label="Delete package" action={deletePackage.bind(null, row.id)} />}
      />
      <PricingForm pkg={row} />
    </>
  );
}
