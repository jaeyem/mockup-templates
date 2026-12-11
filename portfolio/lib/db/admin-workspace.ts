import "server-only";
import { and, asc, count, desc, eq, ilike, inArray, isNull, max, ne, or, sql, type SQL } from "drizzle-orm";
import { connection } from "next/server";
import { getDb } from "./client";
import {
  account,
  activityLog,
  carePlans,
  clientProjects,
  inquiries,
  invoices,
  messages,
  pricingPackages,
  projectFiles,
  projectMilestones,
  revisionRequests,
  session,
  user,
  type InvoiceStatus,
} from "./schema";
import { invoiceDisplayStatus } from "./workspace";

/**
 * The admin's reads across every client. Only call these after requireAdminPage() or requireAdminAction().
 */

async function db() {
  await connection();
  return getDb();
}

// ── Clients ───────────────────────────────────────────────────────────────────────────────────────────

export async function listClients(query = "") {
  const database = await db();
  const q = query.trim();
  const where = q
    ? and(
        eq(user.role, "client"),
        or(ilike(user.name, `%${q}%`), ilike(user.email, `%${q}%`), ilike(user.businessName, `%${q}%`)),
      )
    : eq(user.role, "client");
  const clients = await database
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      businessName: user.businessName,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(where)
    .orderBy(desc(user.createdAt))
    .limit(200);
  if (!clients.length) return [];
  const ids = clients.map((c) => c.id);
  const [projects, unread, unpaid, lastSeen] = await Promise.all([
    database
      .select({ clientId: clientProjects.clientId, n: count() })
      .from(clientProjects)
      .where(inArray(clientProjects.clientId, ids))
      .groupBy(clientProjects.clientId),
    database
      .select({ clientId: clientProjects.clientId, n: count() })
      .from(messages)
      .innerJoin(clientProjects, eq(clientProjects.id, messages.projectId))
      .where(and(inArray(clientProjects.clientId, ids), eq(messages.fromTeam, false), isNull(messages.readAt)))
      .groupBy(clientProjects.clientId),
    database
      .select({ clientId: invoices.clientId, n: count() })
      .from(invoices)
      .where(and(inArray(invoices.clientId, ids), eq(invoices.status, "due")))
      .groupBy(invoices.clientId),
    database
      .select({ userId: session.userId, at: max(session.updatedAt) })
      .from(session)
      .where(inArray(session.userId, ids))
      .groupBy(session.userId),
  ]);
  const by = <T extends { n: number }>(rows: (T & { clientId: string | null })[]) =>
    new Map(rows.map((r) => [r.clientId, r.n]));
  const projectCount = by(projects);
  const unreadCount = by(unread);
  const unpaidCount = by(unpaid);
  const seen = new Map(lastSeen.map((r) => [r.userId, r.at]));
  return clients.map((c) => ({
    ...c,
    projects: projectCount.get(c.id) ?? 0,
    unread: unreadCount.get(c.id) ?? 0,
    unpaid: unpaidCount.get(c.id) ?? 0,
    lastActiveAt: seen.get(c.id) ?? null,
  }));
}

export async function getClient(id: string) {
  const database = await db();
  const [client] = await database
    .select()
    .from(user)
    .where(and(eq(user.id, id), eq(user.role, "client")));
  if (!client) return null;
  const [projects, clientInvoices, clientInquiries, [care], methods] = await Promise.all([
    database
      .select({ project: clientProjects, packageName: pricingPackages.name })
      .from(clientProjects)
      .leftJoin(pricingPackages, eq(pricingPackages.id, clientProjects.packageId))
      .where(eq(clientProjects.clientId, id))
      .orderBy(desc(clientProjects.createdAt)),
    database.select().from(invoices).where(eq(invoices.clientId, id)).orderBy(desc(invoices.issuedAt)),
    database
      .select({
        id: inquiries.id,
        status: inquiries.status,
        createdAt: inquiries.createdAt,
        message: inquiries.message,
      })
      .from(inquiries)
      .where(eq(inquiries.userId, id))
      .orderBy(desc(inquiries.createdAt)),
    database.select().from(carePlans).where(eq(carePlans.clientId, id)),
    database.select({ providerId: account.providerId }).from(account).where(eq(account.userId, id)),
  ]);
  return {
    client,
    projects: projects.map((p) => ({ ...p.project, packageName: p.packageName })),
    invoices: clientInvoices.map((i) => ({ ...i, displayStatus: invoiceDisplayStatus(i) })),
    inquiries: clientInquiries,
    carePlan: care ?? null,
    signInMethods: methods.map((m) => m.providerId),
    /** Invited but hasn't set a password or signed in yet. */
    invitePending: methods.length === 0,
  };
}

/** Clients, for pickers (the invoice form). */
export async function clientOptions() {
  return (await db())
    .select({ id: user.id, name: user.name, email: user.email, businessName: user.businessName })
    .from(user)
    .where(eq(user.role, "client"))
    .orderBy(asc(user.name));
}

export async function projectOptions() {
  return (await db())
    .select({ id: clientProjects.id, title: clientProjects.title, clientId: clientProjects.clientId })
    .from(clientProjects)
    .orderBy(asc(clientProjects.title));
}

// ── Projects ──────────────────────────────────────────────────────────────────────────────────────────

export async function getAdminProject(id: number) {
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  const database = await db();
  const [row] = await database
    .select({
      project: clientProjects,
      client: { id: user.id, name: user.name, email: user.email, businessName: user.businessName },
    })
    .from(clientProjects)
    .innerJoin(user, eq(user.id, clientProjects.clientId))
    .where(eq(clientProjects.id, id));
  if (!row) return null;
  const [milestones, files, requests, [unread]] = await Promise.all([
    database.select().from(projectMilestones).where(eq(projectMilestones.projectId, id)),
    database
      .select()
      .from(projectFiles)
      .where(
        and(
          eq(projectFiles.clientId, row.client.id),
          or(eq(projectFiles.projectId, id), isNull(projectFiles.projectId)),
          ne(projectFiles.kind, "attachment"),
        ),
      )
      .orderBy(desc(projectFiles.createdAt)),
    database
      .select()
      .from(revisionRequests)
      .where(eq(revisionRequests.projectId, id))
      .orderBy(desc(revisionRequests.createdAt)),
    database
      .select({ n: count() })
      .from(messages)
      .where(and(eq(messages.projectId, id), eq(messages.fromTeam, false), isNull(messages.readAt))),
  ]);
  return { ...row, milestones, files, requests, unreadMessages: unread?.n ?? 0 };
}

/** The project an inquiry was turned into, if any. */
export async function projectForInquiry(inquiryId: number) {
  const [row] = await (
    await db()
  )
    .select({ id: clientProjects.id, title: clientProjects.title })
    .from(clientProjects)
    .where(eq(clientProjects.inquiryId, inquiryId));
  return row ?? null;
}

/** Open revision and support requests across all clients, newest first. */
export async function openRequests() {
  return (await db())
    .select({ request: revisionRequests, clientName: user.name, projectTitle: clientProjects.title })
    .from(revisionRequests)
    .innerJoin(user, eq(user.id, revisionRequests.clientId))
    .leftJoin(clientProjects, eq(clientProjects.id, revisionRequests.projectId))
    .where(ne(revisionRequests.status, "done"))
    .orderBy(desc(revisionRequests.createdAt));
}

// ── Messages ──────────────────────────────────────────────────────────────────────────────────────────

/** One row per project thread, with its latest message and how many client messages are unread. */
export async function listThreads(filter: "all" | "unread" = "all") {
  const database = await db();
  const [projects, unread, latest] = await Promise.all([
    database
      .select({
        id: clientProjects.id,
        title: clientProjects.title,
        clientName: user.name,
        businessName: user.businessName,
      })
      .from(clientProjects)
      .innerJoin(user, eq(user.id, clientProjects.clientId)),
    database
      .select({ projectId: messages.projectId, n: count() })
      .from(messages)
      .where(and(eq(messages.fromTeam, false), isNull(messages.readAt)))
      .groupBy(messages.projectId),
    database
      .selectDistinctOn([messages.projectId], {
        projectId: messages.projectId,
        body: messages.body,
        fromTeam: messages.fromTeam,
        attachments: messages.attachments,
        createdAt: messages.createdAt,
      })
      .from(messages)
      .orderBy(messages.projectId, desc(messages.createdAt)),
  ]);
  const unreadBy = new Map(unread.map((u) => [u.projectId, u.n]));
  const latestBy = new Map(latest.map((l) => [l.projectId, l]));
  return projects
    .map((p) => ({ ...p, unread: unreadBy.get(p.id) ?? 0, latest: latestBy.get(p.id) ?? null }))
    .filter((t) => (filter === "unread" ? t.unread > 0 : true))
    .sort((a, b) => (b.latest?.createdAt.getTime() ?? 0) - (a.latest?.createdAt.getTime() ?? 0));
}

export async function unreadClientMessageCount() {
  const [row] = await (
    await db()
  )
    .select({ n: count() })
    .from(messages)
    .where(and(eq(messages.fromTeam, false), isNull(messages.readAt)));
  return row?.n ?? 0;
}

/** A thread with each sender's name. */
export async function adminThread(projectId: number) {
  return (await db())
    .select({ message: messages, senderName: user.name })
    .from(messages)
    .leftJoin(user, eq(user.id, messages.senderId))
    .where(eq(messages.projectId, projectId))
    .orderBy(asc(messages.createdAt));
}

// ── Invoices ──────────────────────────────────────────────────────────────────────────────────────────

export async function listInvoices(status: InvoiceStatus | "overdue" | "all" = "all") {
  const today = new Date().toISOString().slice(0, 10);
  const where: SQL | undefined =
    status === "all"
      ? undefined
      : status === "overdue"
        ? and(eq(invoices.status, "due"), sql`${invoices.dueDate} < ${today}`)
        : eq(invoices.status, status);
  const rows = await (
    await db()
  )
    .select({ invoice: invoices, projectTitle: clientProjects.title })
    .from(invoices)
    .leftJoin(clientProjects, eq(clientProjects.id, invoices.projectId))
    .where(where)
    .orderBy(desc(invoices.issuedAt), desc(invoices.id));
  return rows.map((r) => ({
    ...r.invoice,
    projectTitle: r.projectTitle,
    displayStatus: invoiceDisplayStatus(r.invoice),
  }));
}

export async function getAdminInvoice(id: number) {
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  const [row] = await (await db()).select().from(invoices).where(eq(invoices.id, id));
  return row ? { ...row, displayStatus: invoiceDisplayStatus(row) } : null;
}

// ── Activity ──────────────────────────────────────────────────────────────────────────────────────────

export async function listActivity(opts: { userId?: string; action?: string; limit?: number } = {}) {
  const conditions = [
    opts.userId ? eq(activityLog.userId, opts.userId) : undefined,
    opts.action ? eq(activityLog.action, opts.action) : undefined,
  ].filter(Boolean) as SQL[];
  return (await db())
    .select({ entry: activityLog, email: user.email, name: user.name })
    .from(activityLog)
    .leftJoin(user, eq(user.id, activityLog.userId))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(activityLog.createdAt))
    .limit(opts.limit ?? 200);
}

export async function activityActions() {
  const rows = await (
    await db()
  )
    .selectDistinct({ action: activityLog.action })
    .from(activityLog)
    .orderBy(asc(activityLog.action));
  return rows.map((r) => r.action);
}
