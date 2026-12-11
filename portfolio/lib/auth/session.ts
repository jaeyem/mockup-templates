import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import type { Role } from "./fields";
import { authConfigured, getAuth } from "./server";

/**
 * The data access layer for sign-in. Every page, Server Action and route handler that shows or changes private
 * data calls one of these first: the proxy (proxy.ts) only checks that a session cookie exists.
 */

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  businessName: string | null;
  twoFactorEnabled: boolean;
};

/** The current session, read once per request. Null when signed out (or sign-in isn't configured). */
export const getSession = cache(async () => {
  await connection();
  if (!authConfigured()) return null;
  try {
    const auth = await getAuth();
    return await auth.api.getSession({ headers: await headers() });
  } catch (error) {
    console.error("Session check failed:", error instanceof Error ? error.message : error);
    return null;
  }
});

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await getSession();
  if (!session) return null;
  const u = session.user;
  // Unverified accounts never get a session from Better Auth; this is a second line of defense.
  if (!u.emailVerified) return null;
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    image: u.image ?? null,
    role: u.role === "admin" ? "admin" : "client",
    businessName: u.businessName ?? null,
    twoFactorEnabled: Boolean(u.twoFactorEnabled),
  };
});

function loginUrl(next?: string) {
  return next ? `/login?next=${encodeURIComponent(next)}` : "/login";
}

/** For any signed-in page. */
export async function requireUser(next?: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(loginUrl(next));
  return user;
}

/** For /dashboard pages. Admins have no client workspace, so they're sent to /admin. */
export async function requireClient(next = "/dashboard"): Promise<CurrentUser> {
  const user = await requireUser(next);
  if (user.role !== "client") redirect("/admin");
  return user;
}

/**
 * For /admin pages: signed-out visitors go to sign-in, clients to their dashboard, and an admin without
 * two-factor set up to the setup page (pass allowWithoutTwoFactor on that page only).
 */
export async function requireAdminPage(options?: { allowWithoutTwoFactor?: boolean }): Promise<CurrentUser> {
  const user = await requireUser("/admin");
  if (user.role !== "admin") redirect("/dashboard");
  if (!user.twoFactorEnabled && !options?.allowWithoutTwoFactor) redirect("/admin/two-factor");
  return user;
}

export class UnauthorizedError extends Error {
  constructor(message = "You're signed out. Sign in again to make changes.") {
    super(message);
  }
}

/** For admin Server Actions and route handlers: throws instead of redirecting, so forms can show the message. */
export async function requireAdminAction(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new UnauthorizedError();
  if (user.role !== "admin") throw new UnauthorizedError("Only an admin can do that.");
  if (!user.twoFactorEnabled) throw new UnauthorizedError("Set up two-factor authentication first.");
  return user;
}

/** For client Server Actions and route handlers. */
export async function requireClientAction(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new UnauthorizedError();
  if (user.role !== "client") throw new UnauthorizedError("That's only available in a client account.");
  return user;
}
