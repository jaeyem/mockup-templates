import type { Metadata } from "next";
import { FaqForm } from "@/components/admin/faq-form";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth/session";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "New question" };

export default async function NewFaqFormPage() {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  return (
    <>
      <BackLink href="/admin/faqs">All questions</BackLink>
      <AdminPageHeader title="New question" />
      <FaqForm />
    </>
  );
}
