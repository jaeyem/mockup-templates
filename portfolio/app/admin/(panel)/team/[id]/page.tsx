import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/delete-button";
import { TeamForm } from "@/components/admin/team-form";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { deleteTeamMember } from "@/lib/actions/team";
import { requireAdminPage } from "@/lib/auth/session";
import { getTeamMemberById } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Edit person" };

export default async function EditTeamMemberPage({ params }: PageProps<"/admin/team/[id]">) {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const member = await getTeamMemberById(id);
  if (!member) notFound();
  return (
    <>
      <BackLink href="/admin/team">Team</BackLink>
      <AdminPageHeader
        title={member.name}
        action={<DeleteButton label="Delete person" action={deleteTeamMember.bind(null, member.id)} />}
      />
      <TeamForm member={member} />
    </>
  );
}
