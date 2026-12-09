"use server";

import { after } from "next/server";
import { getDb, hasDatabase } from "@/lib/db/client";
import { inquiries } from "@/lib/db/schema";
import { sendInquiryAutoReply, sendInquiryNotification } from "@/lib/email";
import { getIpHash, isRateLimited } from "@/lib/rate-limit";
import { site } from "@/lib/site";
import { inquirySchema, type InquiryInput } from "@/lib/validation";

export type ContactResult =
  { ok: true } | { ok: false; message: string; fieldErrors?: Partial<Record<keyof InquiryInput, string>> };

const MIN_FILL_MS = 3000;

const fallbackContact = site.publicEmail ? ` You can also email us at ${site.publicEmail}.` : "";

export async function submitInquiry(input: InquiryInput): Promise<ContactResult> {
  const parsed = inquirySchema.safeParse(input);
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
      message: `The contact form isn't connected to a database yet, so your message wasn't saved.${fallbackContact}`,
    };
  }

  const ipHash = await getIpHash();
  if (await isRateLimited(ipHash)) {
    return {
      ok: false,
      message: `You've sent several messages in the last few minutes. Wait 15 minutes and try again.${fallbackContact}`,
    };
  }

  let saved;
  try {
    [saved] = await (
      await getDb()
    )
      .insert(inquiries)
      .values({
        name: data.name,
        businessName: data.businessName,
        email: data.email,
        phone: data.phone || null,
        businessType: data.businessType,
        needs: data.needs,
        budgetRange: data.budgetRange,
        timeline: data.timeline,
        message: data.message,
        ipHash,
      })
      .returning();
  } catch (error) {
    console.error("Saving inquiry failed:", error);
    return {
      ok: false,
      message: `Your message couldn't be saved because of a problem on our side. Try again in a minute.${fallbackContact}`,
    };
  }

  // The inquiry is saved, so email problems never fail the submission. Send after responding.
  after(async () => {
    await Promise.allSettled([sendInquiryNotification(saved), sendInquiryAutoReply(saved)]);
  });

  return { ok: true };
}
