import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/delete-button";
import { TestimonialForm } from "@/components/admin/testimonial-form";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { deleteTestimonial } from "@/lib/actions/testimonials";
import { requireAdminPage } from "@/lib/auth/session";
import { getTestimonialById, listProjects } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Edit testimonial" };

export default async function EditTestimonialPage({ params }: PageProps<"/admin/testimonials/[id]">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const [testimonial, projects] = await Promise.all([getTestimonialById(id), listProjects()]);
  if (!testimonial) notFound();
  return (
    <>
      <BackLink href="/admin/testimonials">All testimonials</BackLink>
      <AdminPageHeader
        title={testimonial.clientName}
        action={<DeleteButton label="Delete testimonial" action={deleteTestimonial.bind(null, testimonial.id)} />}
      />
      <TestimonialForm testimonial={testimonial} projects={projects.map((p) => ({ id: p.id, title: p.title }))} />
    </>
  );
}
