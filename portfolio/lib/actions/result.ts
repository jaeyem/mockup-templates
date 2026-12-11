import "server-only";
import { unstable_rethrow } from "next/navigation";
import type { z } from "zod";
import { hasDatabase } from "@/lib/db/client";
import { requireAdminAction, UnauthorizedError } from "@/lib/auth/session";

export type ActionResult =
  { ok: true; message?: string; url?: string } | { ok: false; message: string; fieldErrors?: Record<string, string> };

export function zodFailure(error: z.ZodError): ActionResult {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return { ok: false, message: "Some fields need fixing. They're marked below.", fieldErrors };
}

/** Postgres unique-violation code, from either driver. */
export function isUniqueViolation(error: unknown): boolean {
  const e = error as { code?: string; cause?: { code?: string } } | null;
  return e?.code === "23505" || e?.cause?.code === "23505";
}

/**
 * Runs an admin mutation: checks the session, then the database, then runs `fn`.
 * Redirects thrown by `fn` pass through; anything else becomes a readable message.
 */
export async function adminAction(fn: () => Promise<ActionResult>): Promise<ActionResult> {
  try {
    await requireAdminAction();
    if (!hasDatabase()) {
      return { ok: false, message: "No database is connected. Set DATABASE_URL, then try again." };
    }
    return await fn();
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof UnauthorizedError) return { ok: false, message: error.message };
    console.error("Admin action failed:", error);
    return { ok: false, message: "That change couldn't be saved because of a server problem. Try again in a moment." };
  }
}
