"use server";

import { updateTag } from "next/cache";
import { getDb } from "@/lib/db/client";
import { tags } from "@/lib/db/queries";
import { siteSettings, type Socials } from "@/lib/db/schema";
import { settingsSchema, type SettingsInput } from "@/lib/validation";
import { adminAction, zodFailure, type ActionResult } from "./result";

export async function saveSettings(input: SettingsInput): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = settingsSchema.safeParse(input);
    if (!parsed.success) return zodFailure(parsed.error);
    const { socials, ...rest } = parsed.data;
    // Empty links are left out so the footer only shows the profiles that exist.
    const links = Object.fromEntries(Object.entries(socials).filter(([, url]) => url)) as Socials;
    const values = { ...rest, socials: links };
    await (
      await getDb()
    )
      .insert(siteSettings)
      .values({ id: 1, ...values })
      .onConflictDoUpdate({ target: siteSettings.id, set: values });
    updateTag(tags.settings);
    return { ok: true, message: "Settings saved. The public site is updated." };
  });
}
