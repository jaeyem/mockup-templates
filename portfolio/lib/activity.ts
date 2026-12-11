import "server-only";
import { createHash } from "node:crypto";
import { and, count, eq, gt, max, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { activityLog } from "@/lib/db/schema";

type Detail = Record<string, string | number | boolean | null>;

function secret(): string {
  return process.env.BETTER_AUTH_SECRET || process.env.AUTH_SECRET || "";
}

/** A one-way hash, so the log can group by IP or email without storing either. */
export function scramble(value: string): string {
  return createHash("sha256").update(`${value}:${secret()}`).digest("hex");
}

export function ipFromHeaders(headers?: Headers | null): string | null {
  if (!headers) return null;
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || null;
}

/**
 * Records sign-ins, password and role changes, and admin actions. Never pass passwords, tokens or links.
 * Logging must never break the action it records, so failures are swallowed.
 */
export async function logActivity(entry: {
  action: string;
  userId?: string | null;
  actorId?: string | null;
  detail?: Detail;
  headers?: Headers | null;
}): Promise<void> {
  try {
    const ip = ipFromHeaders(entry.headers);
    await (await getDb()).insert(activityLog).values({
      action: entry.action,
      userId: entry.userId ?? null,
      actorId: entry.actorId ?? null,
      detail: entry.detail ?? {},
      ipHash: ip ? scramble(ip) : null,
      userAgent: entry.headers?.get("user-agent")?.slice(0, 300) ?? null,
    });
  } catch (error) {
    console.error("Activity log write failed:", error instanceof Error ? error.message : error);
  }
}

/** Failed password sign-ins allowed before a short lockout, and how long it lasts. */
export const LOCKOUT = { attempts: 5, minutes: 15 } as const;

export function emailKey(email: string): string {
  return scramble(email.trim().toLowerCase());
}

/**
 * Minutes left on a lockout for this email, or 0. Counts failed password sign-ins in the last 15 minutes since
 * the last successful one. Keyed by a hash of the email, so it behaves the same whether or not an account exists.
 */
export async function lockoutMinutesLeft(email: string): Promise<number> {
  const key = emailKey(email);
  const db = await getDb();
  const since = new Date(Date.now() - LOCKOUT.minutes * 60_000);
  const [last] = await db
    .select({ at: max(activityLog.createdAt) })
    .from(activityLog)
    .where(and(eq(activityLog.action, "sign_in"), sql`${activityLog.detail}->>'emailKey' = ${key}`));
  const from = last?.at && last.at > since ? last.at : since;
  const [row] = await db
    .select({ n: count(), latest: max(activityLog.createdAt) })
    .from(activityLog)
    .where(
      and(
        eq(activityLog.action, "sign_in_failed"),
        sql`${activityLog.detail}->>'emailKey' = ${key}`,
        gt(activityLog.createdAt, from),
      ),
    );
  if (!row || row.n < LOCKOUT.attempts || !row.latest) return 0;
  const unlocks = row.latest.getTime() + LOCKOUT.minutes * 60_000;
  return Math.max(1, Math.ceil((unlocks - Date.now()) / 60_000));
}
