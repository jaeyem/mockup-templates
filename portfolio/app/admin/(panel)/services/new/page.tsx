import type { Metadata } from "next";
import { ServiceForm } from "@/components/admin/service-form";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth/session";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "New service" };

export default async function NewServicePage() {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  return (
    <>
      <BackLink href="/admin/services">All services</BackLink>
      <AdminPageHeader title="New service" />
      <ServiceForm />
    </>
  );
}
