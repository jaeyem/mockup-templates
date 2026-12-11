import "server-only";
import { createHash } from "node:crypto";
import { and, count, eq, gt } from "drizzle-orm";
import { headers } from "next/headers";
import { getDb } from "@/lib/db/client";
import { inquiries } from "@/lib/db/schema";

const WINDOW_MINUTES = 15;
/** Per account: a client rarely needs more than one project request in a few minutes. */
const MAX_PER_ACCOUNT = 3;
/** Per connection, looser: several clients can share an office network, but one person cycling accounts can't. */
const MAX_PER_IP = 10;

/** Hashes the caller's IP with AUTH_SECRET, so raw IPs are never stored. */
export async function getIpHash(): Promise<string | null> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
  if (!ip) return null;
  return createHash("sha256")
    .update(`${ip}:${process.env.AUTH_SECRET ?? ""}`)
    .digest("hex");
}

/**
 * The end-to-end tests send many requests from one address, so their server may lift the per-connection cap,
 * but only on a local PGlite database (as for sign-in; see lib/auth/server.tsx). The per-account one always holds.
 */
const ipCapLifted = process.env.E2E_NO_RATE_LIMIT === "1" && Boolean(process.env.DATABASE_URL?.startsWith("pglite:"));

/**
 * Database-backed limits on project requests, counted from the inquiries table itself, so they work across
 * serverless instances with no extra service: 3 per account and 10 per connection every 15 minutes.
 */
export async function isRateLimited({ userId, ipHash }: { userId: string; ipHash: string | null }): Promise<boolean> {
  const since = new Date(Date.now() - WINDOW_MINUTES * 60_000);
  const db = await getDb();
  const recent = (where: ReturnType<typeof eq>) =>
    db
      .select({ n: count() })
      .from(inquiries)
      .where(and(where, gt(inquiries.createdAt, since)))
      .then(([row]) => row?.n ?? 0);

  const [mine, fromHere] = await Promise.all([
    recent(eq(inquiries.userId, userId)),
    ipHash && !ipCapLifted ? recent(eq(inquiries.ipHash, ipHash)) : Promise.resolve(0),
  ]);
  return mine >= MAX_PER_ACCOUNT || fromHere >= MAX_PER_IP;
}
