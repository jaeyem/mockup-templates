import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings-form";
import { AdminPageHeader, NoDatabase } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth";
import { getStoredSettings } from "@/lib/db/admin-queries";
import { hasDatabase } from "@/lib/db/client";
import { defaultSettings } from "@/lib/db/seed-data";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireAdminPage();
  if (!hasDatabase()) return <NoDatabase />;
  const s = (await getStoredSettings()) ?? defaultSettings;
  return (
    <>
      <AdminPageHeader title="Settings">Things that change without a new deploy.</AdminPageHeader>
      <SettingsForm
        initial={{
          availabilityOn: s.availabilityOn,
          availabilityText: s.availabilityText,
          contactEmail: s.contactEmail,
          socials: {
            facebook: s.socials.facebook ?? "",
            instagram: s.socials.instagram ?? "",
            linkedin: s.socials.linkedin ?? "",
            github: s.socials.github ?? "",
            tiktok: s.socials.tiktok ?? "",
          },
          timeZone: s.timeZone,
        }}
      />
    </>
  );
}
