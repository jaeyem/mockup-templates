import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader, EmptyState, Flash, NoDatabase } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth";
import { listProjects } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsAdminPage({ searchParams }: PageProps<"/admin/projects">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const [rows, params] = await Promise.all([listProjects(), searchParams]);
  const newButton = <ButtonLink href="/admin/projects/new">Add a project</ButtonLink>;

  return (
    <>
      <AdminPageHeader title="Projects" action={newButton}>
        Published projects appear on the Work page. Featured ones also appear on the home page.
      </AdminPageHeader>
      <Flash
        saved={typeof params.saved === "string" ? params.saved : undefined}
        deleted={typeof params.deleted === "string" ? params.deleted : undefined}
      />
      {rows.length === 0 ? (
        <EmptyState
          title="No projects yet"
          text="Add your first project. Save it as a draft until the case study is ready."
          action={newButton}
        />
      ) : (
        <ul className="divide-y divide-steel-light border-y border-steel-light">
          {rows.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 sm:px-2">
              <Link
                href={`/admin/projects/${p.id}`}
                className="flex-1 font-semibold underline-offset-4 hover:underline"
              >
                {p.title}
              </Link>
              <span className="text-sm text-slate">{p.category}</span>
              {p.isFeatured && (
                <span className="rounded-full bg-signal px-2.5 py-0.5 text-sm font-semibold">Featured</span>
              )}
              <span
                className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${p.status === "published" ? "bg-awning text-paper" : "bg-steel-light text-slate"}`}
              >
                {p.status === "published" ? "Published" : "Draft"}
              </span>
              {p.status === "published" && (
                <Link href={`/work/${p.slug}`} className="text-sm font-semibold text-slate hover:text-ink">
                  View
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
