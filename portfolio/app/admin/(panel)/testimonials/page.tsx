import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader, EmptyState, Flash, NoDatabase } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth";
import { listTestimonials } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Testimonials" };

export default async function TestimonialsAdminPage({ searchParams }: PageProps<"/admin/testimonials">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const [rows, params] = await Promise.all([listTestimonials(), searchParams]);
  const newButton = <ButtonLink href="/admin/testimonials/new">Add a testimonial</ButtonLink>;

  return (
    <>
      <AdminPageHeader title="Testimonials" action={newButton}>
        The section on the home page stays hidden until at least one testimonial is set to show.
      </AdminPageHeader>
      <Flash
        saved={typeof params.saved === "string" ? params.saved : undefined}
        deleted={typeof params.deleted === "string" ? params.deleted : undefined}
      />
      {rows.length === 0 ? (
        <EmptyState
          title="No testimonials yet"
          text="After you finish a project, ask the client for a sentence or two about working with you. Add it here with their permission."
          action={newButton}
        />
      ) : (
        <ul className="divide-y divide-steel-light border-y border-steel-light">
          {rows.map((t) => (
            <li key={t.id} className="py-4 sm:px-2">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <Link
                  href={`/admin/testimonials/${t.id}`}
                  className="flex-1 font-semibold underline-offset-4 hover:underline"
                >
                  {t.clientName}, {t.businessName}
                </Link>
                {t.projectTitle && <span className="text-sm text-slate">{t.projectTitle}</span>}
                <span
                  className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${t.isVisible ? "bg-awning text-paper" : "bg-steel-light text-slate"}`}
                >
                  {t.isVisible ? "Showing" : "Hidden"}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-base text-slate">&ldquo;{t.quote}&rdquo;</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
