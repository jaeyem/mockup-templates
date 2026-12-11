import "server-only";
import { and, asc, count, desc, eq, inArray, isNull, ne, sql } from "drizzle-orm";
import { connection } from "next/server";
import type { CurrentUser } from "@/lib/auth/session";
import { getDb } from "./client";
import {
  carePlans,
  clientProjects,
  inquiries,
  invoices,
  messages,
  notificationPreferences,
  notifications,
  pricingPackages,
  projectFiles,
  projectMilestones,
  revisionRequests,
  savedTemplates,
  templates,
  type ClientProject,
  type Invoice,
  type ProjectFile,
  type ProjectMilestone,
} from "./schema";

/**
 * The client workspace's reads. Every function takes the signed-in client (from requireClient() or
 * requireClientAction()) and filters by their id, so a client can only ever see their own rows: asking for
 * someone else's project id simply returns nothing, and the page shows a 404.
 */

import { stages } from "@/lib/stages";

export { stageLabels, stages } from "@/lib/stages";

export type ProjectSummary = ClientProject & { packageName: string | null };

export type InvoiceView = Invoice & { displayStatus: "Due" | "Paid" | "Overdue" | "Void" };

export function invoiceDisplayStatus(
  i: Pick<Invoice, "status" | "dueDate">,
  today = new Date(),
): InvoiceView["displayStatus"] {
  if (i.status === "paid") return "Paid";
  if (i.status === "void") return "Void";
  return i.dueDate < today.toISOString().slice(0, 10) ? "Overdue" : "Due";
}

async function db() {
  await connection();
  return getDb();
}

export async function myProjects(me: CurrentUser): Promise<ProjectSummary[]> {
  return (await db())
    .select({ project: clientProjects, packageName: pricingPackages.name })
    .from(clientProjects)
    .leftJoin(pricingPackages, eq(pricingPackages.id, clientProjects.packageId))
    .where(eq(clientProjects.clientId, me.id))
    .orderBy(desc(clientProjects.createdAt))
    .then((rows) => rows.map((r) => ({ ...r.project, packageName: r.packageName })));
}

/** One project, only if it's this client's. */
export async function myProject(me: CurrentUser, id: number): Promise<ProjectSummary | null> {
  if (!Number.isSafeInteger(id) || id < 1) return null;
  const [row] = await (
    await db()
  )
    .select({ project: clientProjects, packageName: pricingPackages.name })
    .from(clientProjects)
    .leftJoin(pricingPackages, eq(pricingPackages.id, clientProjects.packageId))
    .where(and(eq(clientProjects.id, id), eq(clientProjects.clientId, me.id)));
  return row ? { ...row.project, packageName: row.packageName } : null;
}

export async function projectMilestonesFor(projectId: number): Promise<ProjectMilestone[]> {
  const rows = await (await db()).select().from(projectMilestones).where(eq(projectMilestones.projectId, projectId));
  return rows.sort((a, b) => stages.indexOf(a.stage) - stages.indexOf(b.stage));
}

/** Files on the Files page (uploads and deliverables), newest first. Optionally one project's. */
export async function myFiles(me: CurrentUser, projectId?: number): Promise<ProjectFile[]> {
  const conditions = [eq(projectFiles.clientId, me.id), ne(projectFiles.kind, "attachment")];
  if (projectId) conditions.push(eq(projectFiles.projectId, projectId));
  return (await db())
    .select()
    .from(projectFiles)
    .where(and(...conditions))
    .orderBy(desc(projectFiles.createdAt));
}

export async function myRevisions(me: CurrentUser, projectId: number) {
  return (await db())
    .select()
    .from(revisionRequests)
    .where(
      and(
        eq(revisionRequests.clientId, me.id),
        eq(revisionRequests.projectId, projectId),
        eq(revisionRequests.kind, "revision"),
      ),
    )
    .orderBy(desc(revisionRequests.createdAt));
}

export async function mySupportRequests(me: CurrentUser) {
  return (await db())
    .select()
    .from(revisionRequests)
    .where(and(eq(revisionRequests.clientId, me.id), eq(revisionRequests.kind, "support")))
    .orderBy(desc(revisionRequests.createdAt));
}

/** A project's thread, oldest first. The caller has already checked the project is this client's. */
export async function threadFor(projectId: number) {
  return (await db()).select().from(messages).where(eq(messages.projectId, projectId)).orderBy(asc(messages.createdAt));
}

/** Unread messages from our team, per project. */
export async function myUnreadByProject(me: CurrentUser): Promise<Map<number, number>> {
  const rows = await (
    await db()
  )
    .select({ projectId: messages.projectId, n: count() })
    .from(messages)
    .innerJoin(clientProjects, eq(clientProjects.id, messages.projectId))
    .where(and(eq(clientProjects.clientId, me.id), eq(messages.fromTeam, true), isNull(messages.readAt)))
    .groupBy(messages.projectId);
  return new Map(rows.map((r) => [r.projectId, r.n]));
}

export async function myLatestMessages(me: CurrentUser, limit = 3) {
  return (await db())
    .select({
      id: messages.id,
      projectId: messages.projectId,
      projectTitle: clientProjects.title,
      body: messages.body,
      fromTeam: messages.fromTeam,
      readAt: messages.readAt,
      createdAt: messages.createdAt,
    })
    .from(messages)
    .innerJoin(clientProjects, eq(clientProjects.id, messages.projectId))
    .where(eq(clientProjects.clientId, me.id))
    .orderBy(desc(messages.createdAt))
    .limit(limit);
}

export async function myInvoices(me: CurrentUser): Promise<InvoiceView[]> {
  const rows = await (
    await db()
  )
    .select()
    .from(invoices)
    .where(and(eq(invoices.clientId, me.id), ne(invoices.status, "void")))
    .orderBy(desc(invoices.issuedAt), desc(invoices.id));
  return rows.map((i) => ({ ...i, displayStatus: invoiceDisplayStatus(i) }));
}

export async function myInvoice(me: CurrentUser, id: number): Promise<InvoiceView | null> {
  if (!Number.isSafeInteger(id) || id < 1) return null;
  const [row] = await (
    await db()
  )
    .select()
    .from(invoices)
    .where(and(eq(invoices.id, id), eq(invoices.clientId, me.id)));
  return row ? { ...row, displayStatus: invoiceDisplayStatus(row) } : null;
}

export async function myCarePlan(me: CurrentUser) {
  const [row] = await (await db()).select().from(carePlans).where(eq(carePlans.clientId, me.id));
  return row ?? null;
}

export async function mySavedTemplates(me: CurrentUser) {
  return (await db())
    .select({ template: templates, savedAt: savedTemplates.createdAt })
    .from(savedTemplates)
    .innerJoin(templates, eq(templates.id, savedTemplates.templateId))
    .where(and(eq(savedTemplates.userId, me.id), eq(templates.isPublished, true)))
    .orderBy(desc(savedTemplates.createdAt));
}

export async function mySavedTemplateIds(userId: string): Promise<number[]> {
  const rows = await (
    await db()
  )
    .select({ id: savedTemplates.templateId })
    .from(savedTemplates)
    .where(eq(savedTemplates.userId, userId));
  return rows.map((r) => r.id);
}

export async function myNotifications(userId: string, limit = 12) {
  return (await db())
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

export async function myUnreadNotificationCount(userId: string): Promise<number> {
  const [row] = await (
    await db()
  )
    .select({ n: count() })
    .from(notifications)
    .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)));
  return row?.n ?? 0;
}

export async function myNotificationPreferences(userId: string) {
  const [row] = await (
    await db()
  )
    .select()
    .from(notificationPreferences)
    .where(eq(notificationPreferences.userId, userId));
  return row ?? { userId, milestone: true, message: true, file: true, invoice: true, revision: true };
}

/** Counts for the sidebar badges: unread messages and invoices still to pay. */
export async function myBadgeCounts(me: CurrentUser) {
  const database = await db();
  const today = new Date().toISOString().slice(0, 10);
  const [[unread], [unpaid]] = await Promise.all([
    database
      .select({ n: count() })
      .from(messages)
      .innerJoin(clientProjects, eq(clientProjects.id, messages.projectId))
      .where(and(eq(clientProjects.clientId, me.id), eq(messages.fromTeam, true), isNull(messages.readAt))),
    database
      .select({ n: count(), overdue: sql<number>`count(*) filter (where ${invoices.dueDate} < ${today})` })
      .from(invoices)
      .where(and(eq(invoices.clientId, me.id), eq(invoices.status, "due"))),
  ]);
  return {
    unreadMessages: unread?.n ?? 0,
    unpaidInvoices: unpaid?.n ?? 0,
    overdueInvoices: Number(unpaid?.overdue ?? 0),
  };
}

/** Revision rounds used on a project: every revision request counts, whatever its status. */
export async function revisionRoundsUsed(projectId: number): Promise<number> {
  const [row] = await (
    await db()
  )
    .select({ n: count() })
    .from(revisionRequests)
    .where(and(eq(revisionRequests.projectId, projectId), eq(revisionRequests.kind, "revision")));
  return row?.n ?? 0;
}

/** Attachment rows for a set of file ids, limited to this client's. */
export async function myFilesById(me: CurrentUser, ids: number[]) {
  if (!ids.length) return [];
  return (await db())
    .select()
    .from(projectFiles)
    .where(and(eq(projectFiles.clientId, me.id), inArray(projectFiles.id, ids)));
}

/** Contact-form requests linked to this account (same verified email). */
export async function myInquiries(me: CurrentUser) {
  return (await db())
    .select({ id: inquiries.id, message: inquiries.message, status: inquiries.status, createdAt: inquiries.createdAt })
    .from(inquiries)
    .where(eq(inquiries.userId, me.id))
    .orderBy(desc(inquiries.createdAt))
    .limit(5);
}

/** How a request's status reads to the client. */
export const inquiryStatusForClient = {
  new: "Received",
  contacted: "In conversation",
  won: "Project starting",
  lost: "Closed",
} as const;
