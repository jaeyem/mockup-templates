"use server";

import { head } from "@vercel/blob";
import { randomUUID } from "node:crypto";
import { and, count, eq, inArray, isNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { after } from "next/server";
import { z } from "zod";
import { InviteEmail } from "@/emails/auth";
import { logActivity } from "@/lib/activity";
import { requireAdminAction, UnauthorizedError, type CurrentUser } from "@/lib/auth/session";
import { createInviteToken } from "@/lib/auth/tokens";
import { getDb } from "@/lib/db/client";
import {
  account,
  carePlans,
  clientProjects,
  inquiries,
  invoices,
  messages,
  projectFiles,
  projectMilestones,
  revisionRequests,
  user,
  type Attachment,
  type ProjectFile,
} from "@/lib/db/schema";
import { sendMail } from "@/lib/mailer";
import { notifyClient } from "@/lib/notify";
import { site } from "@/lib/site";
import { stageLabels, stages, type Stage } from "@/lib/stages";
import { allowedTypes, clientFolder, deleteStored, MAX_FILE_BYTES, storageMode } from "@/lib/storage";
import type { Result, SentMessage, UploadedFile } from "./workspace";

/** Runs a team action: admin with two-factor, or a readable refusal. Unexpected failures become a message. */
async function teamAction<T>(fn: (me: CurrentUser) => Promise<Result<T>>): Promise<Result<T>> {
  try {
    const me = await requireAdminAction();
    return await fn(me);
  } catch (error) {
    if (error instanceof UnauthorizedError) return { ok: false, message: error.message };
    console.error("Team action failed:", error instanceof Error ? error.message : error);
    return { ok: false, message: "That didn't save because of a server problem. Try again in a moment." };
  }
}

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2027-01-31.")
  .or(z.literal(""))
  .transform((v) => v || null);

async function projectById(id: number) {
  const [row] = await (await getDb()).select().from(clientProjects).where(eq(clientProjects.id, id));
  return row ?? null;
}

function revalidateProject(projectId: number, clientId: string) {
  revalidatePath(`/admin/client-projects/${projectId}`);
  revalidatePath(`/admin/clients/${clientId}`);
  revalidatePath("/dashboard", "layout");
}

// ── Invites ───────────────────────────────────────────────────────────────────────────────────────────

async function sendInvite(clientId: string, projectTitle: string) {
  const db = await getDb();
  const [client] = await db.select({ name: user.name, email: user.email }).from(user).where(eq(user.id, clientId));
  if (!client) return;
  const token = await createInviteToken(clientId);
  await sendMail({
    to: client.email,
    subject: `Your project dashboard for ${projectTitle}`,
    react: (
      <InviteEmail
        name={client.name}
        url={`${site.url}/invite/${token}`}
        siteUrl={site.url}
        projectTitle={projectTitle}
      />
    ),
  });
}

export async function resendInvite(clientId: string): Promise<Result> {
  return teamAction(async (me) => {
    const db = await getDb();
    const [hasAccount] = await db.select({ n: count() }).from(account).where(eq(account.userId, clientId));
    if ((hasAccount?.n ?? 0) > 0) return { ok: false, message: "They've already set up their account." };
    const [project] = await db
      .select({ title: clientProjects.title })
      .from(clientProjects)
      .where(eq(clientProjects.clientId, clientId))
      .limit(1);
    await sendInvite(clientId, project?.title ?? "your project");
    await logActivity({ action: "invite_sent", userId: clientId, actorId: me.id, headers: await headers() });
    return { ok: true, message: "Invite sent" };
  });
}

// ── Turning a won inquiry into a project ──────────────────────────────────────────────────────────────

const convertSchema = z.object({
  inquiryId: z.number().int().positive(),
  title: z.string().trim().min(2, "Give the project a name.").max(160),
  packageId: z.number().int().positive().nullable(),
  startDate: dateString,
  estLaunchDate: dateString,
  revisionRounds: z.number().int().min(0).max(10),
});

export async function convertInquiry(
  input: z.input<typeof convertSchema>,
): Promise<Result<{ projectId: number; invited: boolean }>> {
  return teamAction(async (me) => {
    const parsed = convertSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." };
    const data = parsed.data;
    const db = await getDb();
    const [inquiry] = await db.select().from(inquiries).where(eq(inquiries.id, data.inquiryId));
    if (!inquiry) return { ok: false, message: "This inquiry no longer exists." };
    const [existingProject] = await db
      .select({ id: clientProjects.id })
      .from(clientProjects)
      .where(eq(clientProjects.inquiryId, inquiry.id));
    if (existingProject) return { ok: false, message: "This inquiry is already a project." };

    const email = inquiry.email.trim().toLowerCase();
    let [client] = await db.select().from(user).where(eq(user.email, email));
    if (client && client.role === "admin") return { ok: false, message: "That email belongs to a team account." };
    let created = false;
    if (!client) {
      // No password and not verified yet: the invite link verifies the email when they set a password.
      [client] = await db
        .insert(user)
        .values({
          id: randomUUID(),
          name: inquiry.name,
          email,
          emailVerified: false,
          role: "client",
          businessName: inquiry.businessName,
        })
        .returning();
      created = true;
    }

    const [project] = await db
      .insert(clientProjects)
      .values({
        clientId: client.id,
        title: data.title,
        packageId: data.packageId,
        inquiryId: inquiry.id,
        status: "discover",
        progress: 0,
        startDate: data.startDate,
        estLaunchDate: data.estLaunchDate,
        revisionRounds: data.revisionRounds,
      })
      .returning();
    await db.insert(projectMilestones).values(
      stages.map((stage) => ({
        projectId: project.id,
        stage,
        dueDate: stage === "launch" ? data.estLaunchDate : null,
      })),
    );
    await db
      .update(inquiries)
      .set({ status: "won", userId: client.id, isRead: true })
      .where(eq(inquiries.id, inquiry.id));

    const [accounts] = await db.select({ n: count() }).from(account).where(eq(account.userId, client.id));
    const invited = (accounts?.n ?? 0) === 0;
    const h = await headers();
    await logActivity({
      action: "project_created",
      userId: client.id,
      actorId: me.id,
      detail: { projectId: project.id, newClient: created },
      headers: h,
    });
    if (invited) {
      await sendInvite(client.id, project.title);
      await logActivity({ action: "invite_sent", userId: client.id, actorId: me.id, headers: h });
    } else {
      const clientId = client.id;
      after(() =>
        notifyClient(clientId, {
          type: "milestone",
          title: `${project.title} has started`,
          body: "Your project is set up. Follow the timeline, share files and message us from your dashboard.",
          href: `/dashboard/projects/${project.id}`,
          actionLabel: "Open your project",
        }),
      );
    }
    revalidatePath("/admin/inquiries");
    revalidatePath("/admin/clients");
    return { ok: true, data: { projectId: project.id, invited } };
  });
}

// ── Project management ────────────────────────────────────────────────────────────────────────────────

const projectSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().trim().min(2, "Give the project a name.").max(160),
  status: z.enum(stages),
  progress: z.number().int().min(0).max(100),
  stagingUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || /^https?:\/\/\S+$/.test(v), "Use a full address starting with https://.")
    .transform((v) => v || null),
  startDate: dateString,
  estLaunchDate: dateString,
  revisionRounds: z.number().int().min(0).max(10),
  milestones: z.array(z.object({ stage: z.enum(stages), dueDate: dateString })).max(5),
});

export async function updateClientProject(input: z.input<typeof projectSchema>): Promise<Result> {
  return teamAction(async (me) => {
    const parsed = projectSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." };
    const { id, milestones, ...values } = parsed.data;
    const before = await projectById(id);
    if (!before) return { ok: false, message: "This project no longer exists." };
    const db = await getDb();
    await db
      .update(clientProjects)
      .set({ ...values, updatedAt: new Date() })
      .where(eq(clientProjects.id, id));

    // Stages before the current one are done; the current one and later aren't (all of them, once live).
    const reached = stages.indexOf(values.status);
    const existing = await db.select().from(projectMilestones).where(eq(projectMilestones.projectId, id));
    const now = new Date();
    for (const stage of stages) {
      const done = values.status === "live" ? true : stages.indexOf(stage) < reached;
      const row = existing.find((m) => m.stage === stage);
      const dueDate = milestones.find((m) => m.stage === stage)?.dueDate ?? row?.dueDate ?? null;
      const completedAt = done ? (row?.completedAt ?? now) : null;
      if (row) await db.update(projectMilestones).set({ dueDate, completedAt }).where(eq(projectMilestones.id, row.id));
      else await db.insert(projectMilestones).values({ projectId: id, stage, dueDate, completedAt });
    }

    // Tell the client what changed, in their words.
    const changes: string[] = [];
    if (before.status !== values.status) {
      const prev = stageLabels[before.status as Stage];
      changes.push(
        values.status === "live"
          ? "Your site is live."
          : stages.indexOf(values.status) > stages.indexOf(before.status as Stage)
            ? `${prev} is complete. Your project moved to ${stageLabels[values.status]}.`
            : `Your project is back in ${stageLabels[values.status]}.`,
      );
    }
    if (before.stagingUrl !== values.stagingUrl && values.stagingUrl)
      changes.push("There's a new preview link to look at.");
    if (before.progress !== values.progress && before.status === values.status)
      changes.push(`Progress is now ${values.progress}%.`);
    if (before.estLaunchDate !== values.estLaunchDate && values.estLaunchDate)
      changes.push("The planned launch date changed.");
    if (before.revisionRounds !== values.revisionRounds)
      changes.push(`Your package now includes ${values.revisionRounds} revision rounds.`);
    const datesChanged = milestones.some((m) => existing.find((e) => e.stage === m.stage)?.dueDate !== m.dueDate);
    if (datesChanged && !changes.length) changes.push("The timeline dates were updated.");

    if (changes.length) {
      const title =
        before.status !== values.status
          ? values.status === "live"
            ? `${values.title} is live`
            : `${values.title}: now in ${stageLabels[values.status]}`
          : `${values.title} was updated`;
      after(() =>
        notifyClient(before.clientId, {
          type: "milestone",
          title,
          body: changes.join(" "),
          href: `/dashboard/projects/${id}`,
          actionLabel: "Open your project",
        }),
      );
    }
    await logActivity({
      action: "project_updated",
      userId: before.clientId,
      actorId: me.id,
      detail: { projectId: id, stage: values.status },
    });
    revalidateProject(id, before.clientId);
    return { ok: true, message: changes.length ? "Saved, and the client was notified" : "Saved" };
  });
}

// ── Files: deliverables and attachments ───────────────────────────────────────────────────────────────

function toUploaded(f: ProjectFile): UploadedFile {
  return {
    id: f.id,
    name: f.name,
    contentType: f.contentType,
    size: f.size,
    kind: f.kind,
    projectId: f.projectId,
    createdAt: f.createdAt.toISOString(),
  };
}

async function notifyDeliverable(file: ProjectFile) {
  if (file.kind !== "deliverable" || !file.projectId) return;
  const project = await projectById(file.projectId);
  if (!project) return;
  const projectId = file.projectId;
  after(() =>
    notifyClient(file.clientId, {
      type: "file",
      title: `New file: ${file.name}`,
      body: `We shared a file for ${project.title}.`,
      href: `/dashboard/projects/${projectId}#files`,
      actionLabel: "See the file",
    }),
  );
  revalidateProject(projectId, file.clientId);
}

const recordSchema = z.object({
  url: z.string().url(),
  pathname: z.string().min(1).max(400),
  name: z.string().trim().min(1).max(200),
  projectId: z.number().int().positive().nullable(),
  kind: z.enum(["deliverable", "attachment"]),
  clientId: z.string().min(1).optional(),
});

/** After an admin's browser uploads to Vercel Blob: checks the folder and the real type and size, then records it. */
export async function recordTeamUpload(input: z.input<typeof recordSchema>): Promise<Result<UploadedFile>> {
  return teamAction(async (me) => {
    if (storageMode() !== "blob") return { ok: false, message: "Uploads aren't set up." };
    const parsed = recordSchema.safeParse(input);
    if (!parsed.success || !parsed.data.clientId) return { ok: false, message: "That upload couldn't be recorded." };
    const { url, pathname, name, projectId, kind, clientId } = parsed.data;
    if (!pathname.startsWith(clientFolder(clientId)))
      return { ok: false, message: "That upload is in the wrong folder." };
    if (projectId) {
      const project = await projectById(projectId);
      if (!project || project.clientId !== clientId)
        return { ok: false, message: "That project belongs to someone else." };
    }
    const meta = await head(url);
    if (meta.pathname !== pathname) return { ok: false, message: "That upload couldn't be checked." };
    if (!allowedTypes[meta.contentType] || meta.size > MAX_FILE_BYTES) {
      await deleteStored([url]);
      return { ok: false, message: "That file type or size isn't allowed." };
    }
    const [row] = await (
      await getDb()
    )
      .insert(projectFiles)
      .values({
        clientId,
        projectId,
        uploadedBy: me.id,
        kind,
        name,
        url,
        pathname,
        contentType: meta.contentType,
        size: meta.size,
      })
      .returning();
    await notifyDeliverable(row);
    return { ok: true, data: toUploaded(row) };
  });
}

/** The local upload route records files itself; this sends the "new file" notification afterwards. */
export async function announceDeliverable(fileId: number): Promise<Result> {
  return teamAction(async () => {
    const [file] = await (await getDb()).select().from(projectFiles).where(eq(projectFiles.id, fileId));
    if (!file) return { ok: false, message: "That file no longer exists." };
    await notifyDeliverable(file);
    return { ok: true };
  });
}

const linkSchema = z.object({
  projectId: z.number().int().positive(),
  name: z.string().trim().min(1, "Name the link, like “Homepage design”.").max(200),
  url: z
    .string()
    .trim()
    .refine((v) => /^https:\/\/\S+$/.test(v), "Use a full address starting with https://."),
});

export async function addDeliverableLink(input: z.input<typeof linkSchema>): Promise<Result> {
  return teamAction(async (me) => {
    const parsed = linkSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the link." };
    const project = await projectById(parsed.data.projectId);
    if (!project) return { ok: false, message: "This project no longer exists." };
    const [row] = await (
      await getDb()
    )
      .insert(projectFiles)
      .values({
        clientId: project.clientId,
        projectId: project.id,
        uploadedBy: me.id,
        kind: "deliverable",
        name: parsed.data.name,
        url: parsed.data.url,
        contentType: "text/uri-list",
      })
      .returning();
    await notifyDeliverable(row);
    return { ok: true, message: "Link shared" };
  });
}

export async function deleteTeamFile(fileId: number): Promise<Result> {
  return teamAction(async () => {
    const db = await getDb();
    const [file] = await db.select().from(projectFiles).where(eq(projectFiles.id, fileId));
    if (!file) return { ok: true };
    if (file.pathname) await deleteStored([file.url]);
    await db.delete(projectFiles).where(eq(projectFiles.id, fileId));
    if (file.projectId) revalidateProject(file.projectId, file.clientId);
    return { ok: true, message: "File deleted" };
  });
}

// ── Revision and support requests ─────────────────────────────────────────────────────────────────────

const requestStatusLabels = { open: "Received", in_progress: "In progress", done: "Done" } as const;

export async function updateRequestStatus(id: number, status: "open" | "in_progress" | "done"): Promise<Result> {
  return teamAction(async () => {
    if (!(status in requestStatusLabels)) return { ok: false, message: "Pick a status." };
    const db = await getDb();
    const [row] = await db
      .update(revisionRequests)
      .set({ status, updatedAt: new Date() })
      .where(eq(revisionRequests.id, id))
      .returning();
    if (!row) return { ok: false, message: "This request no longer exists." };
    const href =
      row.kind === "support"
        ? "/dashboard/care-plan"
        : row.projectId
          ? `/dashboard/projects/${row.projectId}#revisions`
          : "/dashboard";
    after(() =>
      notifyClient(row.clientId, {
        type: "revision",
        title:
          status === "done" ? "Your change is done" : `Your request is ${requestStatusLabels[status].toLowerCase()}`,
        body: row.description.length > 140 ? `${row.description.slice(0, 140)}…` : row.description,
        href,
        actionLabel: "See the request",
      }),
    );
    if (row.projectId) revalidateProject(row.projectId, row.clientId);
    revalidatePath("/admin");
    return { ok: true, message: `Marked ${requestStatusLabels[status].toLowerCase()}` };
  });
}

// ── Messages ──────────────────────────────────────────────────────────────────────────────────────────

const messageSchema = z.object({
  projectId: z.number().int().positive(),
  body: z.string().trim().max(5000, "Keep messages under 5,000 characters."),
  attachmentIds: z.array(z.number().int().positive()).max(10).default([]),
});

export async function teamSendMessage(input: z.input<typeof messageSchema>): Promise<Result<SentMessage>> {
  return teamAction(async (me) => {
    const parsed = messageSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the message." };
    const { projectId, body, attachmentIds } = parsed.data;
    if (!body && !attachmentIds.length) return { ok: false, message: "Write a message or attach a file." };
    const project = await projectById(projectId);
    if (!project) return { ok: false, message: "This project no longer exists." };
    const db = await getDb();
    const files = attachmentIds.length
      ? await db
          .select()
          .from(projectFiles)
          .where(
            and(
              inArray(projectFiles.id, attachmentIds),
              eq(projectFiles.clientId, project.clientId),
              eq(projectFiles.kind, "attachment"),
            ),
          )
      : [];
    const attachments: Attachment[] = files.map((f) => ({
      fileId: f.id,
      name: f.name,
      contentType: f.contentType,
      size: f.size,
    }));
    const [row] = await db
      .insert(messages)
      .values({ projectId, senderId: me.id, fromTeam: true, body, attachments })
      .returning();
    if (files.length)
      await db
        .update(projectFiles)
        .set({ projectId })
        .where(
          inArray(
            projectFiles.id,
            files.map((f) => f.id),
          ),
        );
    after(() =>
      notifyClient(project.clientId, {
        type: "message",
        title: `New message about ${project.title}`,
        body: body
          ? body.length > 200
            ? `${body.slice(0, 200)}…`
            : body
          : `${attachments.length} file${attachments.length === 1 ? "" : "s"} attached`,
        href: `/dashboard/messages/${projectId}`,
        actionLabel: "Reply",
      }),
    );
    revalidatePath("/admin/messages");
    revalidatePath("/dashboard", "layout");
    return { ok: true, data: { id: row.id, body: row.body, attachments, createdAt: row.createdAt.toISOString() } };
  });
}

/** Marks the client's messages in a thread read: their "seen" receipts. */
export async function markClientMessagesRead(projectId: number): Promise<Result> {
  return teamAction(async () => {
    await (
      await getDb()
    )
      .update(messages)
      .set({ readAt: new Date() })
      .where(and(eq(messages.projectId, projectId), eq(messages.fromTeam, false), isNull(messages.readAt)));
    revalidatePath("/admin", "layout");
    return { ok: true };
  });
}

// ── Invoices ──────────────────────────────────────────────────────────────────────────────────────────

const invoiceSchema = z.object({
  clientId: z.string().min(1, "Pick a client."),
  projectId: z.number().int().positive().nullable(),
  items: z
    .array(
      z.object({
        description: z.string().trim().min(1, "Describe each line.").max(200),
        amountCents: z.number().int().min(1, "Each line needs an amount.").max(100_000_000),
      }),
    )
    .min(1, "Add at least one line.")
    .max(20),
  issuedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick the issue date."),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a due date."),
  notes: z.string().trim().max(1000).default(""),
});

async function nextInvoiceNumber(year: number): Promise<string> {
  const prefix = `SV-${year}-`;
  const [row] = await (
    await getDb()
  )
    .select({ top: sql<string | null>`max(${invoices.number})` })
    .from(invoices)
    // Only numbers in the SV-2027-0001 form count, so a hand-made or imported number can't break the sequence.
    .where(sql`${invoices.number} ~ ${`^${prefix}[0-9]{4,}$`}`);
  const last = row?.top ? Number(row.top.slice(prefix.length)) || 0 : 0;
  return `${prefix}${String(last + 1).padStart(4, "0")}`;
}

export async function createInvoice(
  input: z.input<typeof invoiceSchema>,
): Promise<Result<{ id: number; number: string }>> {
  return teamAction(async (me) => {
    const parsed = invoiceSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the invoice." };
    const data = parsed.data;
    if (data.dueDate < data.issuedAt) return { ok: false, message: "The due date is before the issue date." };
    const db = await getDb();
    const [client] = await db
      .select()
      .from(user)
      .where(and(eq(user.id, data.clientId), eq(user.role, "client")));
    if (!client) return { ok: false, message: "That client no longer exists." };
    if (data.projectId) {
      const project = await projectById(data.projectId);
      if (!project || project.clientId !== client.id)
        return { ok: false, message: "That project belongs to another client." };
    }
    const amountCents = data.items.reduce((sum, i) => sum + i.amountCents, 0);
    let row: typeof invoices.$inferSelect | undefined;
    // Two invoices created at the same moment could pick the same number; the unique index catches it, so retry.
    for (let attempt = 0; attempt < 3 && !row; attempt++) {
      try {
        [row] = await db
          .insert(invoices)
          .values({
            clientId: client.id,
            projectId: data.projectId,
            number: await nextInvoiceNumber(Number(data.issuedAt.slice(0, 4))),
            billedName: client.name,
            billedEmail: client.email,
            billedBusiness: client.businessName,
            items: data.items,
            amountCents,
            status: "due",
            issuedAt: data.issuedAt,
            dueDate: data.dueDate,
            notes: data.notes,
          })
          .returning();
      } catch (error) {
        const code =
          (error as { code?: string; cause?: { code?: string } }).code ??
          (error as { cause?: { code?: string } }).cause?.code;
        if (code !== "23505" || attempt === 2) throw error;
      }
    }
    if (!row) return { ok: false, message: "The invoice couldn't be numbered. Try again." };
    const invoice = row;
    after(() =>
      notifyClient(client.id, {
        type: "invoice",
        title: `Invoice ${invoice.number}`,
        body: `${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amountCents / 100)} is due by ${new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${invoice.dueDate}T00:00:00Z`))}.`,
        href: "/dashboard/invoices",
        actionLabel: "View the invoice",
      }),
    );
    await logActivity({
      action: "invoice_created",
      userId: client.id,
      actorId: me.id,
      detail: { number: invoice.number },
    });
    revalidatePath("/admin/invoices");
    revalidatePath(`/admin/clients/${client.id}`);
    revalidatePath("/dashboard", "layout");
    return { ok: true, data: { id: invoice.id, number: invoice.number } };
  });
}

export async function setInvoiceStatus(id: number, status: "paid" | "void" | "due"): Promise<Result> {
  return teamAction(async (me) => {
    if (!["paid", "void", "due"].includes(status)) return { ok: false, message: "Pick a status." };
    const [row] = await (
      await getDb()
    )
      .update(invoices)
      .set({ status, paidAt: status === "paid" ? new Date() : null })
      .where(eq(invoices.id, id))
      .returning();
    if (!row) return { ok: false, message: "This invoice no longer exists." };
    if (status === "paid" && row.clientId) {
      const clientId = row.clientId;
      after(() =>
        notifyClient(clientId, {
          type: "invoice",
          title: `Payment received for ${row.number}`,
          body: "Thank you. The invoice is marked paid, and the PDF in your dashboard shows it.",
          href: "/dashboard/invoices",
          actionLabel: "View invoices",
        }),
      );
    }
    await logActivity({
      action: `invoice_${status}`,
      userId: row.clientId,
      actorId: me.id,
      detail: { number: row.number },
    });
    revalidatePath("/admin/invoices");
    if (row.clientId) revalidatePath(`/admin/clients/${row.clientId}`);
    revalidatePath("/dashboard", "layout");
    return {
      ok: true,
      message: status === "paid" ? "Marked paid" : status === "void" ? "Invoice voided" : "Marked due",
    };
  });
}

// ── Care plan ─────────────────────────────────────────────────────────────────────────────────────────

const careSchema = z.object({ clientId: z.string().min(1), isActive: z.boolean(), renewsAt: dateString });

export async function setCarePlan(input: z.input<typeof careSchema>): Promise<Result> {
  return teamAction(async (me) => {
    const parsed = careSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." };
    const { clientId, isActive, renewsAt } = parsed.data;
    const today = new Date().toISOString().slice(0, 10);
    await (
      await getDb()
    )
      .insert(carePlans)
      .values({ clientId, isActive, startedAt: isActive ? today : null, renewsAt })
      .onConflictDoUpdate({
        target: carePlans.clientId,
        set: {
          isActive,
          renewsAt,
          updatedAt: new Date(),
          ...(isActive ? { startedAt: sql`coalesce(${carePlans.startedAt}, ${today})` } : {}),
        },
      });
    await logActivity({
      action: isActive ? "care_plan_started" : "care_plan_stopped",
      userId: clientId,
      actorId: me.id,
    });
    revalidatePath(`/admin/clients/${clientId}`);
    revalidatePath("/dashboard", "layout");
    return { ok: true, message: isActive ? "Care plan on" : "Care plan off" };
  });
}
