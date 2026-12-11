"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { logActivity } from "@/lib/activity";
import { claimInquiries, getAuth } from "@/lib/auth/server";
import { consumeInvite, readInvite } from "@/lib/auth/tokens";
import { getDb } from "@/lib/db/client";

const schema = z.object({
  token: z.string().min(20).max(128),
  name: z.string().trim().min(1, "Enter your name.").max(120, "Keep it under 120 characters."),
  password: z.string().min(8, "Use at least 8 characters.").max(128, "Use 128 characters or fewer."),
});

export type InviteResult = { ok: true } | { ok: false; message: string; field?: "name" | "password" };

/**
 * "Set your password" from an invite email: sets the password, confirms the email (the link proved it), links
 * any inquiries from that address, and signs the person in.
 */
export async function acceptInvite(input: z.input<typeof schema>): Promise<InviteResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue?.path[0] === "name" ? "name" : issue?.path[0] === "password" ? "password" : undefined;
    return { ok: false, message: issue?.message ?? "Check the form and try again.", field };
  }
  const { token, name, password } = parsed.data;

  const invite = await readInvite(token);
  if (!invite) return { ok: false, message: "This invite has expired or was already used. Ask us for a new one." };
  if (invite.hasPassword) return { ok: false, message: "This account already has a password. Sign in instead." };

  const userId = await consumeInvite(token);
  if (userId !== invite.userId) return { ok: false, message: "This invite was already used. Sign in instead." };

  const auth = await getAuth();
  const ctx = await auth.$context;
  const hash = await ctx.password.hash(password);
  await ctx.internalAdapter.linkAccount({ userId, providerId: "credential", accountId: userId, password: hash });
  await ctx.internalAdapter.updateUser(userId, { name, emailVerified: true });
  await claimInquiries(await getDb(), userId, invite.email);

  const h = await headers();
  await logActivity({ action: "invite_accepted", userId, headers: h });
  try {
    await auth.api.signInEmail({ body: { email: invite.email, password }, headers: h });
  } catch {
    // The password is set; if sign-in hiccups, the person can sign in by hand.
    return { ok: false, message: "Your password is set. Sign in to open your dashboard." };
  }
  return { ok: true };
}
