import { and, isNotNull, lt, ne } from "drizzle-orm";
import type { Database } from "./db/connect";
import { activityLog, inquiries, session, verification } from "./db/schema";
import { legal } from "./legal";

/**
 * Keeps the promises in the privacy policy (lib/legal.ts → retention):
 * - the scrambled internet address stored for spam limits is cleared once it's no longer needed;
 * - inquiries that didn't become a project ("won") are deleted after the set number of months;
 * - the account security log (sign-ins, failed attempts, security changes) is deleted after the set months;
 * - expired sign-in sessions (which hold the device's IP address) and expired email links are removed.
 * Runs after each new inquiry and on every deploy (lib/db/migrate.ts). Safe to run any time.
 */
export async function applyRetention(
  db: Database,
): Promise<{ ipCleared: number; inquiriesDeleted: number; activityDeleted: number; sessionsDeleted: number }> {
  const now = new Date();
  const ipCutoff = new Date(now.getTime() - legal.retention.ipHashHours * 3_600_000);
  const inquiryCutoff = new Date(now);
  inquiryCutoff.setMonth(inquiryCutoff.getMonth() - legal.retention.inquiryMonths);
  const activityCutoff = new Date(now);
  activityCutoff.setMonth(activityCutoff.getMonth() - legal.retention.securityLogMonths);

  const cleared = await db
    .update(inquiries)
    .set({ ipHash: null })
    .where(and(isNotNull(inquiries.ipHash), lt(inquiries.createdAt, ipCutoff)))
    .returning({ id: inquiries.id });
  const deleted = await db
    .delete(inquiries)
    .where(and(ne(inquiries.status, "won"), lt(inquiries.createdAt, inquiryCutoff)))
    .returning({ id: inquiries.id });
  const activity = await db
    .delete(activityLog)
    .where(lt(activityLog.createdAt, activityCutoff))
    .returning({ id: activityLog.id });
  const sessions = await db.delete(session).where(lt(session.expiresAt, now)).returning({ id: session.id });
  await db.delete(verification).where(lt(verification.expiresAt, now));
  return {
    ipCleared: cleared.length,
    inquiriesDeleted: deleted.length,
    activityDeleted: activity.length,
    sessionsDeleted: sessions.length,
  };
}
