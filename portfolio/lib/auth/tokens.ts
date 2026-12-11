import "server-only";
import { randomBytes } from "node:crypto";
import { connection } from "next/server";
import { getAuth } from "./server";

const INVITE_DAYS = 7;
const invitePrefix = "client-invite:";

/** The email a still-valid password-reset token belongs to, so the reset page can sign the person in after. */
export async function resetTokenEmail(token: string): Promise<string | null> {
  await connection();
  if (!/^[A-Za-z0-9_-]{8,128}$/.test(token)) return null;
  const ctx = await (await getAuth()).$context;
  const row = await ctx.internalAdapter.findVerificationValue(`reset-password:${token}`);
  if (!row || row.expiresAt < new Date()) return null;
  const user = await ctx.internalAdapter.findUserById(row.value);
  return user?.email ?? null;
}

/** Creates a single-use "Set your password" link for an invited client. Returns the token. */
export async function createInviteToken(userId: string): Promise<string> {
  const ctx = await (await getAuth()).$context;
  const token = randomBytes(32).toString("base64url");
  // One live invite per person: a new one replaces any older link.
  await ctx.internalAdapter.createVerificationValue({
    identifier: `${invitePrefix}${token}`,
    value: userId,
    expiresAt: new Date(Date.now() + INVITE_DAYS * 86_400_000),
  });
  return token;
}

export type Invite = { userId: string; name: string; email: string; hasPassword: boolean };

/** Reads an invite without using it up, for the "Set your password" page. */
export async function readInvite(token: string): Promise<Invite | null> {
  await connection();
  if (!/^[A-Za-z0-9_-]{20,128}$/.test(token)) return null;
  const ctx = await (await getAuth()).$context;
  const row = await ctx.internalAdapter.findVerificationValue(`${invitePrefix}${token}`);
  if (!row || row.expiresAt < new Date()) return null;
  const user = await ctx.internalAdapter.findUserById(row.value);
  if (!user) return null;
  const credential = await ctx.internalAdapter.findCredentialAccount(user.id);
  return { userId: user.id, name: user.name, email: user.email, hasPassword: Boolean(credential?.password) };
}

/** Uses the invite up (atomically, so a link works once). Returns the user id it was for. */
export async function consumeInvite(token: string): Promise<string | null> {
  if (!/^[A-Za-z0-9_-]{20,128}$/.test(token)) return null;
  const ctx = await (await getAuth()).$context;
  const row = await ctx.internalAdapter.consumeVerificationValue(`${invitePrefix}${token}`);
  return row?.value ?? null;
}
