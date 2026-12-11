import type { Metadata } from "next";
import { ProjectForm } from "@/components/admin/project-form";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth/session";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "New project" };

export default async function NewProjectPage() {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  return (
    <>
      <BackLink href="/admin/projects">All projects</BackLink>
      <AdminPageHeader title="New project" />
      <ProjectForm />
    </>
  );
}
