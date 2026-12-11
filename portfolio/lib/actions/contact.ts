"use server";

import { eq } from "drizzle-orm";
import { after } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getDb, hasDatabase } from "@/lib/db/client";
import { getSettings } from "@/lib/db/queries";
import { inquiries, pricingPackages, templates } from "@/lib/db/schema";
import { sendInquiryAutoReply, sendInquiryNotification } from "@/lib/email";
import { getIpHash, isRateLimited } from "@/lib/rate-limit";
import { applyRetention } from "@/lib/retention";
import { inquirySchema, type InquiryInput } from "@/lib/validation";

export type ContactResult =
  { ok: true } | { ok: false; message: string; fieldErrors?: Partial<Record<keyof InquiryInput, string>> };

const MIN_FILL_MS = 3000;

async function fallbackContact(): Promise<string> {
  const { contactEmail } = await getSettings();
  return contactEmail ? ` You can also email us at ${contactEmail}.` : "";
}

/** A project request, sent from the dashboard. It belongs to the signed-in client and replies go to their account email. */
export async function submitInquiry(input: InquiryInput): Promise<ContactResult> {
  const me = await getCurrentUser().catch(() => null);
  if (!me || me.role !== "client") {
    return { ok: false, message: "Sign in to your client account to send a project request." };
  }
  const parsed = inquirySchema.safeParse({ ...input, email: me.email });
  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof InquiryInput, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof InquiryInput | undefined;
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, message: "Some answers need fixing. They're marked below.", fieldErrors };
  }
  const data = parsed.data;

  // Bots: report success so they don't retry, but store and send nothing.
  if (data.website || Date.now() - data.startedAt < MIN_FILL_MS) return { ok: true };

  if (!hasDatabase()) {
    return {
      ok: false,
      message: `Project requests aren't connected to a database yet, so yours wasn't saved.${await fallbackContact()}`,
    };
  }

  const ipHash = await getIpHash();
  if (await isRateLimited({ userId: me.id, ipHash })) {
    return {
      ok: false,
      message: `You've sent several requests in the last few minutes. Wait 15 minutes and try again.${await fallbackContact()}`,
    };
  }

  const db = await getDb();
  let saved;
  let packageName: string | null = null;
  let templateName: string | null = null;
  try {
    // A package or template may have been deleted since the page loaded: keep the message, drop the link.
    const [pkg] = data.packageId
      ? await db
          .select({ id: pricingPackages.id, name: pricingPackages.name })
          .from(pricingPackages)
          .where(eq(pricingPackages.id, data.packageId))
      : [];
    const [tpl] = data.templateId
      ? await db
          .select({ id: templates.id, name: templates.name })
          .from(templates)
          .where(eq(templates.id, data.templateId))
      : [];
    packageName = pkg?.name ?? null;
    templateName = tpl?.name ?? null;

    // Tied to the account, so it shows up under "Your requests" in their dashboard straight away.
    [saved] = await db
      .insert(inquiries)
      .values({
        userId: me.id,
        name: data.name,
        email: me.email,
        businessName: data.businessName || null,
        phone: data.phone || null,
        businessType: data.businessType || null,
        packageId: pkg?.id ?? null,
        templateId: tpl?.id ?? null,
        needs: [],
        budgetRange: data.budgetRange || null,
        timeline: data.timeline || null,
        message: data.message,
        ipHash,
      })
      .returning();
  } catch (error) {
    console.error("Saving inquiry failed:", error);
    return {
      ok: false,
      message: `Your message couldn't be saved because of a problem on our side. Try again in a minute.${await fallbackContact()}`,
    };
  }

  // The inquiry is saved, so email problems never fail the submission. Send after responding.
  const context = { packageName, templateName };
  after(async () => {
    await Promise.allSettled([
      sendInquiryNotification(saved, context),
      sendInquiryAutoReply(saved),
      // Clear expired spam-check hashes and old inquiries, as the privacy policy says.
      applyRetention(db),
    ]);
  });

  return { ok: true };
}
