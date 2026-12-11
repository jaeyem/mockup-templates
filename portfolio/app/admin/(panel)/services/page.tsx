import type { Metadata } from "next";
import { AdminList, AdminPageHeader, EmptyState, Flash, NoDatabase } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/session";
import { listServices } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Services" };

export default async function AdminListPage({ searchParams }: PageProps<"/admin/services">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const [rows, params] = await Promise.all([listServices(), searchParams]);
  const newButton = <ButtonLink href="/admin/services/new">Add a service</ButtonLink>;

  return (
    <>
      <AdminPageHeader title="Services" action={newButton}>
        The services list on the home and Services pages. Hovering a name shows its image.
      </AdminPageHeader>
      <Flash
        saved={typeof params.saved === "string" ? params.saved : undefined}
        deleted={typeof params.deleted === "string" ? params.deleted : undefined}
      />
      {rows.length === 0 ? (
        <EmptyState
          title="No services yet"
          text="Add at least one so visitors know what we offer."
          action={newButton}
        />
      ) : (
        <AdminList
          items={rows.map((r) => ({
            id: r.id,
            href: `/admin/services/${r.id}`,
            title: r.name,
            meta: r.image ? undefined : "No image",
          }))}
        />
      )}
    </>
  );
}
