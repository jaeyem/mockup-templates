import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/delete-button";
import { ServiceForm } from "@/components/admin/service-form";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { deleteService } from "@/lib/actions/services";
import { requireAdminPage } from "@/lib/auth/session";
import { getServiceById } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Edit service" };

export default async function EditServicePage({ params }: PageProps<"/admin/services/[id]">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const service = await getServiceById(id);
  if (!service) notFound();
  return (
    <>
      <BackLink href="/admin/services">All services</BackLink>
      <AdminPageHeader
        title={service.name}
        action={<DeleteButton label="Delete service" action={deleteService.bind(null, service.id)} />}
      />
      <ServiceForm service={service} />
    </>
  );
}
