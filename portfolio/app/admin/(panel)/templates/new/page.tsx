import type { Metadata } from "next";
import { TemplateForm } from "@/components/admin/template-form";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth/session";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "New template" };

export default async function NewTemplateFormPage() {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  return (
    <>
      <BackLink href="/admin/templates">All templates</BackLink>
      <AdminPageHeader title="New template" />
      <TemplateForm />
    </>
  );
}
