import "server-only";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  account,
  activityLog,
  carePlans,
  clientProjects,
  inquiries,
  invoices,
  messages,
  notificationPreferences,
  notifications,
  projectFiles,
  projectMilestones,
  revisionRequests,
  savedTemplates,
  session,
  templates,
  user,
} from "@/lib/db/schema";
import { deleteStored } from "@/lib/storage";

/** Before an account is deleted: removes its stored files (the database rows go with the account). */
export async function deleteClientFiles(clientId: string): Promise<void> {
  const db = await getDb();
  const files = await db
    .select({ url: projectFiles.url })
    .from(projectFiles)
    .where(eq(projectFiles.clientId, clientId));
  await deleteStored(files.map((f) => f.url));
}

/**
 * Everything we hold about a client, for "Download my data". Leaves out secrets: password hashes, session
 * tokens, OAuth tokens and two-factor secrets. Files are listed with their names and sizes.
 */
export async function exportClientData(clientId: string) {
  const db = await getDb();
  const [profile] = await db
    .select({
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      businessName: user.businessName,
      image: user.image,
      twoFactorEnabled: user.twoFactorEnabled,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(eq(user.id, clientId));

  const projects = await db.select().from(clientProjects).where(eq(clientProjects.clientId, clientId));
  const projectIds = projects.map((p) => p.id);
  const inProjects = <T>(rows: Promise<T[]>) => (projectIds.length ? rows : Promise.resolve([] as T[]));

  const [milestones, thread, files, requests, bills, plan, alerts, prefs, saved, signIns, sessions, linked, sent] =
    await Promise.all([
      inProjects(db.select().from(projectMilestones).where(inArray(projectMilestones.projectId, projectIds))),
      inProjects(
        db
          .select({
            projectId: messages.projectId,
            fromTeam: messages.fromTeam,
            body: messages.body,
            attachments: messages.attachments,
            readAt: messages.readAt,
            createdAt: messages.createdAt,
          })
          .from(messages)
          .where(inArray(messages.projectId, projectIds))
          .orderBy(asc(messages.createdAt)),
      ),
      db
        .select({
          name: projectFiles.name,
          kind: projectFiles.kind,
          projectId: projectFiles.projectId,
          contentType: projectFiles.contentType,
          size: projectFiles.size,
          createdAt: projectFiles.createdAt,
        })
        .from(projectFiles)
        .where(eq(projectFiles.clientId, clientId)),
      db.select().from(revisionRequests).where(eq(revisionRequests.clientId, clientId)),
      db.select().from(invoices).where(eq(invoices.clientId, clientId)),
      db.select().from(carePlans).where(eq(carePlans.clientId, clientId)),
      db.select().from(notifications).where(eq(notifications.userId, clientId)).orderBy(desc(notifications.createdAt)),
      db.select().from(notificationPreferences).where(eq(notificationPreferences.userId, clientId)),
      db
        .select({ template: templates.name, savedAt: savedTemplates.createdAt })
        .from(savedTemplates)
        .innerJoin(templates, eq(templates.id, savedTemplates.templateId))
        .where(eq(savedTemplates.userId, clientId)),
      db
        .select({ action: activityLog.action, detail: activityLog.detail, at: activityLog.createdAt })
        .from(activityLog)
        .where(eq(activityLog.userId, clientId))
        .orderBy(desc(activityLog.createdAt)),
      db
        .select({ createdAt: session.createdAt, expiresAt: session.expiresAt, userAgent: session.userAgent })
        .from(session)
        .where(eq(session.userId, clientId)),
      db
        .select({ provider: account.providerId, createdAt: account.createdAt })
        .from(account)
        .where(eq(account.userId, clientId)),
      db
        .select({
          name: inquiries.name,
          businessName: inquiries.businessName,
          email: inquiries.email,
          phone: inquiries.phone,
          message: inquiries.message,
          createdAt: inquiries.createdAt,
        })
        .from(inquiries)
        .where(eq(inquiries.userId, clientId)),
    ]);

  return {
    exportedAt: new Date().toISOString(),
    about:
      "Everything StudioVertix holds about your account. Passwords are stored only as one-way hashes, so they aren't included.",
    profile,
    signInMethods: linked.map((a) => (a.provider === "credential" ? "password" : a.provider)),
    projects: projects.map((p) => ({ ...p, milestones: milestones.filter((m) => m.projectId === p.id) })),
    messages: thread,
    files,
    requests: requests,
    invoices: bills,
    carePlan: plan[0] ?? null,
    notifications: alerts,
    notificationPreferences: prefs[0] ?? null,
    savedTemplates: saved,
    inquiries: sent,
    activeSessions: sessions,
    activity: signIns,
  };
}
