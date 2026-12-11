import type { Metadata } from "next";
import { AdminList, AdminPageHeader, EmptyState, Flash, NoDatabase } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/session";
import { listFaqs } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "FAQ" };

export default async function AdminListPage({ searchParams }: PageProps<"/admin/faqs">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const [rows, params] = await Promise.all([listFaqs(), searchParams]);
  const newButton = <ButtonLink href="/admin/faqs/new">Add a question</ButtonLink>;

  return (
    <>
      <AdminPageHeader title="FAQ" action={newButton}>
        Questions answered on the home page. Six to eight works best.
      </AdminPageHeader>
      <Flash
        saved={typeof params.saved === "string" ? params.saved : undefined}
        deleted={typeof params.deleted === "string" ? params.deleted : undefined}
      />
      {rows.length === 0 ? (
        <EmptyState title="No questions yet" text="Without questions, the FAQ section is hidden." action={newButton} />
      ) : (
        <AdminList items={rows.map((r) => ({ id: r.id, href: `/admin/faqs/${r.id}`, title: r.question }))} />
      )}
    </>
  );
}
