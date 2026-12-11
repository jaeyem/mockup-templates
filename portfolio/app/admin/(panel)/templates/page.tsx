import type { Metadata } from "next";
import { AdminList, AdminPageHeader, EmptyState, Flash, NoDatabase, VisibilityBadge } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/session";
import { listTemplates } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";
import { previewTarget } from "@/lib/previews";
import { formatPrice } from "@/lib/site";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Templates" };

export default async function AdminListPage({ searchParams }: PageProps<"/admin/templates">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const [rows, params] = await Promise.all([listTemplates(), searchParams]);
  const newButton = <ButtonLink href="/admin/templates/new">Add a template</ButtonLink>;

  return (
    <>
      <AdminPageHeader title="Templates" action={newButton}>
        The designs in the home carousel and on the Templates page. The first eight by sort order show in the carousel.
      </AdminPageHeader>
      <Flash
        saved={typeof params.saved === "string" ? params.saved : undefined}
        deleted={typeof params.deleted === "string" ? params.deleted : undefined}
      />
      {rows.length === 0 ? (
        <EmptyState
          title="No templates yet"
          text="Add one with a full-page screenshot and a live preview address."
          action={newButton}
        />
      ) : (
        <AdminList
          items={rows.map((r) => ({
            id: r.id,
            href: `/admin/templates/${r.id}`,
            title: r.name,
            meta: `${r.businessType}, from ${formatPrice(r.startingPrice)}`,
            badge:
              previewTarget(r).kind === "missing" ? (
                <span className="rounded-full bg-danger px-2.5 py-0.5 text-sm font-semibold text-canvas">
                  Preview missing
                </span>
              ) : (
                <VisibilityBadge on={r.isPublished} />
              ),
          }))}
        />
      )}
    </>
  );
}
