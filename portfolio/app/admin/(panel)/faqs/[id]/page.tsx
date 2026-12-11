import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/delete-button";
import { FaqForm } from "@/components/admin/faq-form";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { deleteFaq } from "@/lib/actions/faqs";
import { requireAdminPage } from "@/lib/auth/session";
import { getFaqById } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Edit question" };

export default async function EditFaqFormPage({ params }: PageProps<"/admin/faqs/[id]">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const row = await getFaqById(id);
  if (!row) notFound();
  return (
    <>
      <BackLink href="/admin/faqs">All questions</BackLink>
      <AdminPageHeader
        title="Edit question"
        action={<DeleteButton label="Delete question" action={deleteFaq.bind(null, row.id)} />}
      />
      <FaqForm faq={row} />
    </>
  );
}
