import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/delete-button";
import { TemplateForm } from "@/components/admin/template-form";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { deleteTemplate } from "@/lib/actions/templates";
import { requireAdminPage } from "@/lib/auth/session";
import { getTemplateById } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Edit template" };

export default async function EditTemplateFormPage({ params }: PageProps<"/admin/templates/[id]">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const row = await getTemplateById(id);
  if (!row) notFound();
  return (
    <>
      <BackLink href="/admin/templates">All templates</BackLink>
      <AdminPageHeader
        title={row.name}
        action={<DeleteButton label="Delete template" action={deleteTemplate.bind(null, row.id)} />}
      />
      <TemplateForm template={row} />
    </>
  );
}
