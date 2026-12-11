import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AdminPageHeader, EmptyState, Flash, NoDatabase, VisibilityBadge } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/button";
import { requireAdminPage } from "@/lib/auth/session";
import { listTeam } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Team" };

export default async function TeamAdminPage({ searchParams }: PageProps<"/admin/team">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const [rows, params] = await Promise.all([listTeam(), searchParams]);
  const newButton = <ButtonLink href="/admin/team/new">Add a person</ButtonLink>;

  return (
    <>
      <AdminPageHeader title="Team" action={newButton}>
        The people on the about page, and the overlapping photos in the home page&apos;s about section.
      </AdminPageHeader>
      <Flash
        saved={typeof params.saved === "string" ? params.saved : undefined}
        deleted={typeof params.deleted === "string" ? params.deleted : undefined}
      />
      {rows.length === 0 ? (
        <EmptyState
          title="No one on the team list"
          text="Add the people clients will work with. The about page shows the story without photos until then."
          action={newButton}
        />
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {rows.map((m) => (
            <li key={m.id} className="flex items-center gap-4 py-3 sm:px-2">
              <div className="relative h-15 w-12 shrink-0 overflow-hidden rounded-field border border-line bg-raised">
                {m.photo && <Image src={m.photo} alt="" fill sizes="48px" className="object-cover" />}
              </div>
              <Link
                href={`/admin/team/${m.id}`}
                className="min-w-0 flex-1 font-medium underline-offset-4 hover:underline"
              >
                {m.name}
              </Link>
              <span className="text-sm text-muted">{m.role}</span>
              <VisibilityBadge on={m.isVisible} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
