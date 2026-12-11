import type { Metadata } from "next";
import { PricingForm } from "@/components/admin/pricing-form";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth/session";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "New package" };

export default async function NewPricingFormPage() {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  return (
    <>
      <BackLink href="/admin/pricing">All packages</BackLink>
      <AdminPageHeader title="New package" />
      <PricingForm />
    </>
  );
}
