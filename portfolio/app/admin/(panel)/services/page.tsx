import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader, EmptyState, Flash, NoDatabase } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth";
import { listServices } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";
import { formatPrice } from "@/lib/site";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Services" };

export default async function ServicesAdminPage({ searchParams }: PageProps<"/admin/services">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const [rows, params] = await Promise.all([listServices(), searchParams]);
  const newButton = <ButtonLink href="/admin/services/new">Add a service</ButtonLink>;

  return (
    <>
      <AdminPageHeader title="Services" action={newButton}>
        These make up the price board on the home and Services pages.
      </AdminPageHeader>
      <Flash
        saved={typeof params.saved === "string" ? params.saved : undefined}
        deleted={typeof params.deleted === "string" ? params.deleted : undefined}
      />
      {rows.length === 0 ? (
        <EmptyState
          title="No services yet"
          text="Add at least one so visitors know what you offer and roughly what it costs."
          action={newButton}
        />
      ) : (
        <ul className="divide-y divide-steel-light border-y border-steel-light">
          {rows.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 sm:px-2">
              <Link
                href={`/admin/services/${s.id}`}
                className="flex-1 font-semibold underline-offset-4 hover:underline"
              >
                {s.name}
              </Link>
              <span className="text-base">
                {s.startingPrice != null ? `from ${formatPrice(s.startingPrice)}` : "Quoted per project"}
              </span>
              <span className="text-sm text-slate">{s.timeline}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
