import "server-only";
import { createHash } from "node:crypto";
import { and, count, eq, gt } from "drizzle-orm";
import { headers } from "next/headers";
import { getDb } from "@/lib/db/client";
import { inquiries } from "@/lib/db/schema";

const WINDOW_MINUTES = 15;
const MAX_PER_WINDOW = 3;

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
 * Database-backed limit: at most 3 inquiries per IP every 15 minutes. It uses the
 * inquiries table itself, so it works across serverless instances with no extra service.
 */
export async function isRateLimited(ipHash: string | null): Promise<boolean> {
  if (!ipHash) return false;
  const since = new Date(Date.now() - WINDOW_MINUTES * 60_000);
  const [row] = await (
    await getDb()
  )
    .select({ n: count() })
    .from(inquiries)
    .where(and(eq(inquiries.ipHash, ipHash), gt(inquiries.createdAt, since)));
  return (row?.n ?? 0) >= MAX_PER_WINDOW;
}
