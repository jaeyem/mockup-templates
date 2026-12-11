import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/delete-button";
import { ProjectForm } from "@/components/admin/project-form";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { deleteProject } from "@/lib/actions/projects";
import { requireAdminPage } from "@/lib/auth/session";
import { getProjectById } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Edit project" };

export default async function EditProjectPage({ params }: PageProps<"/admin/projects/[id]">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const project = await getProjectById(id);
  if (!project) notFound();

  return (
    <>
      <BackLink href="/admin/projects">All projects</BackLink>
      <AdminPageHeader
        title={project.title}
        action={<DeleteButton label="Delete project" action={deleteProject.bind(null, project.id)} />}
      />
      <ProjectForm project={project} />
    </>
  );
}
