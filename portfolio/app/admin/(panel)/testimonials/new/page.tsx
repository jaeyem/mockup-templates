import type { Metadata } from "next";
import { TestimonialForm } from "@/components/admin/testimonial-form";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth/session";
import { listProjects } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "New testimonial" };

export default async function NewTestimonialPage() {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const projects = (await listProjects()).map((p) => ({ id: p.id, title: p.title }));
  return (
    <>
      <BackLink href="/admin/testimonials">All testimonials</BackLink>
      <AdminPageHeader title="New testimonial" />
      <TestimonialForm projects={projects} />
    </>
  );
}
