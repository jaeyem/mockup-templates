import type { Metadata } from "next";
import { AdminList, AdminPageHeader, EmptyState, Flash, NoDatabase, VisibilityBadge } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth";
import { listPackages } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";
import { formatAud, formatPrice } from "@/lib/site";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Pricing" };

export default async function AdminListPage({ searchParams }: PageProps<"/admin/pricing">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const [rows, params] = await Promise.all([listPackages(), searchParams]);
  const newButton = <ButtonLink href="/admin/pricing/new">Add a package</ButtonLink>;

  return (
    <>
      <AdminPageHeader title="Pricing" action={newButton}>
        The packages on the home and Pricing pages. One-time packages show as cards; monthly ones show as an add-on.
      </AdminPageHeader>
      <Flash
        saved={typeof params.saved === "string" ? params.saved : undefined}
        deleted={typeof params.deleted === "string" ? params.deleted : undefined}
      />
      {rows.length === 0 ? (
        <EmptyState
          title="No packages yet"
          text="Without packages, the pricing section is hidden and visitors can only ask for a quote."
          action={newButton}
        />
      ) : (
        <AdminList
          items={rows.map((r) => ({
            id: r.id,
            href: `/admin/pricing/${r.id}`,
            title: r.name,
            meta: `${r.isFromPrice ? "from " : ""}${formatPrice(r.priceUsd)}${r.billing === "monthly" ? " a month" : ""}${r.priceAud != null ? ` (≈ ${formatAud(r.priceAud)})` : ""}`,
            badge: r.isHighlighted ? <VisibilityBadge on onLabel="Most popular" /> : undefined,
          }))}
        />
      )}
    </>
  );
}
