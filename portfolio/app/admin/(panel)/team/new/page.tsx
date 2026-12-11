import type { Metadata } from "next";
import { TeamForm } from "@/components/admin/team-form";
import { AdminPageHeader, BackLink, NoDatabase } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth/session";
import { hasDatabase } from "@/lib/db/client";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Add a person" };

export default async function NewTeamMemberPage() {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  return (
    <>
      <BackLink href="/admin/team">Team</BackLink>
      <AdminPageHeader title="Add a person" />
      <TeamForm />
    </>
  );
}
