import { and, isNotNull, lt, ne } from "drizzle-orm";
import type { Database } from "./db/connect";
import { inquiries } from "./db/schema";
import { legal } from "./legal";

/**
 * Keeps the promises in the privacy policy (lib/legal.ts → retention):
 * - the scrambled internet address stored for spam limits is cleared once it's no longer needed;
 * - inquiries that didn't become a project ("won") are deleted after the set number of months.
 * Runs after each new inquiry and on every deploy (lib/db/migrate.ts). Safe to run any time.
 */
export async function applyRetention(db: Database): Promise<{ ipCleared: number; inquiriesDeleted: number }> {
  const now = Date.now();
  const ipCutoff = new Date(now - legal.retention.ipHashHours * 3_600_000);
  const inquiryCutoff = new Date(now);
  inquiryCutoff.setMonth(inquiryCutoff.getMonth() - legal.retention.inquiryMonths);

  const cleared = await db
    .update(inquiries)
    .set({ ipHash: null })
    .where(and(isNotNull(inquiries.ipHash), lt(inquiries.createdAt, ipCutoff)))
    .returning({ id: inquiries.id });
  const deleted = await db
    .delete(inquiries)
    .where(and(ne(inquiries.status, "won"), lt(inquiries.createdAt, inquiryCutoff)))
    .returning({ id: inquiries.id });
  return { ipCleared: cleared.length, inquiriesDeleted: deleted.length };
}
