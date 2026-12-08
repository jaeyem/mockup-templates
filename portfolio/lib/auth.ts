import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth, authConfigured, isAdminEmail } from "@/auth";

/** The signed-in admin's email, or null. Never throws. */
export async function getAdminEmail(): Promise<string | null> {
  // Always a request-time read: never prerendered or shared between visitors.
  await connection();
  if (!authConfigured()) return null;
  const session = await auth();
  const email = session?.user?.email ?? null;
  return isAdminEmail(email) ? email : null;
}

/** For admin pages: sends anyone else to the sign-in page. */
export async function requireAdminPage(): Promise<string> {
  const email = await getAdminEmail();
  if (!email) redirect("/admin/sign-in");
  return email;
}

export class UnauthorizedError extends Error {
  constructor() {
    super("You're signed out. Sign in again to make changes.");
  }
}

/** For server actions: throws instead of redirecting, so the form can show the message. */
export async function requireAdminAction(): Promise<string> {
  const email = await getAdminEmail();
  if (!email) throw new UnauthorizedError();
  return email;
}
