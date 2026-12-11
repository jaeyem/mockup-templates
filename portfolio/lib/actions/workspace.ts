"use server";

import { head } from "@vercel/blob";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { after } from "next/server";
import { z } from "zod";
import { logActivity } from "@/lib/activity";
import { getAuth } from "@/lib/auth/server";
import { requireClientAction, UnauthorizedError, type CurrentUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import {
  carePlans,
  clientProjects,
  messages,
  notificationPreferences,
  notifications,
  projectFiles,
  revisionRequests,
  savedTemplates,
  templates,
  user,
  type Attachment,
  type ProjectFile,
} from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/session";
import { notifyTeam } from "@/lib/notify";
import { allowedTypes, clientFolder, deleteStored, MAX_FILE_BYTES, storageMode } from "@/lib/storage";

export type Result<T = undefined> = { ok: true; data?: T; message?: string } | { ok: false; message: string };

/** Runs a client action: checks the session and role first; turns unexpected failures into a readable message. */
async function clientAction<T>(fn: (me: CurrentUser) => Promise<Result<T>>): Promise<Result<T>> {
  try {
    const me = await requireClientAction();
    return await fn(me);
  } catch (error) {
    if (error instanceof UnauthorizedError) return { ok: false, message: error.message };
    console.error("Client action failed:", error instanceof Error ? error.message : error);
    return { ok: false, message: "That didn't save because of a problem on our side. Try again in a moment." };
  }
}

async function ownProject(me: CurrentUser, projectId: number) {
  const [row] = await (
    await getDb()
  )
    .select({ id: clientProjects.id, title: clientProjects.title, revisionRounds: clientProjects.revisionRounds })
    .from(clientProjects)
    .where(and(eq(clientProjects.id, projectId), eq(clientProjects.clientId, me.id)));
  return row ?? null;
}

/** Attachments the client uploaded for this message or request: theirs, and not yet attached to anything. */
async function ownAttachments(me: CurrentUser, ids: number[]): Promise<Attachment[]> {
  if (!ids.length) return [];
  const rows = await (
    await getDb()
  )
    .select()
    .from(projectFiles)
    .where(and(eq(projectFiles.clientId, me.id), eq(projectFiles.kind, "attachment"), inArray(projectFiles.id, ids)));
  return rows.map((f) => ({ fileId: f.id, name: f.name, contentType: f.contentType, size: f.size }));
}

// ── Messages ──────────────────────────────────────────────────────────────────────────────────────────

const messageSchema = z.object({
  projectId: z.number().int().positive(),
  body: z.string().trim().max(5000, "Keep messages under 5,000 characters."),
  attachmentIds: z.array(z.number().int().positive()).max(10).default([]),
});

export type SentMessage = { id: number; body: string; attachments: Attachment[]; createdAt: string };

export async function sendMessage(input: z.input<typeof messageSchema>): Promise<Result<SentMessage>> {
  return clientAction(async (me) => {
    const parsed = messageSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check your message." };
    const { projectId, body, attachmentIds } = parsed.data;
    if (!body && !attachmentIds.length) return { ok: false, message: "Write a message or attach a file." };
    const project = await ownProject(me, projectId);
    if (!project) return { ok: false, message: "That project isn't in your account." };

    const attachments = await ownAttachments(me, attachmentIds);
    const db = await getDb();
    const [row] = await db
      .insert(messages)
      .values({ projectId, senderId: me.id, fromTeam: false, body, attachments })
      .returning();
    if (attachments.length) {
      await db
        .update(projectFiles)
        .set({ projectId })
        .where(
          inArray(
            projectFiles.id,
            attachments.map((a) => a.fileId),
          ),
        );
    }
    after(() =>
      notifyTeam({
        subject: `New message: ${project.title}`,
        title: `${me.name} sent a message`,
        body: body || `${attachments.length} attachment${attachments.length === 1 ? "" : "s"}`,
        href: `/admin/messages/${projectId}`,
      }),
    );
    revalidatePath("/dashboard", "layout");
    return { ok: true, data: { id: row.id, body: row.body, attachments, createdAt: row.createdAt.toISOString() } };
  });
}

/** Marks our team's messages in a thread as read (the read receipts our team sees). */
export async function markThreadRead(projectId: number): Promise<Result> {
  return clientAction(async (me) => {
    if (!(await ownProject(me, projectId))) return { ok: false, message: "That project isn't in your account." };
    await (
      await getDb()
    )
      .update(messages)
      .set({ readAt: new Date() })
      .where(and(eq(messages.projectId, projectId), eq(messages.fromTeam, true), isNull(messages.readAt)));
    return { ok: true };
  });
}

// ── Revisions and care plan requests ──────────────────────────────────────────────────────────────────

const requestSchema = z.object({
  projectId: z.number().int().positive().nullable(),
  description: z
    .string()
    .trim()
    .min(10, "Describe the change in a sentence or two.")
    .max(5000, "Keep it under 5,000 characters."),
  screenshotIds: z.array(z.number().int().positive()).max(6).default([]),
});

export async function submitRevision(input: z.input<typeof requestSchema>): Promise<Result> {
  return clientAction(async (me) => {
    const parsed = requestSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." };
    const { projectId, description, screenshotIds } = parsed.data;
    if (!projectId) return { ok: false, message: "Choose a project." };
    const project = await ownProject(me, projectId);
    if (!project) return { ok: false, message: "That project isn't in your account." };

    const db = await getDb();
    const used = await db
      .select({ id: revisionRequests.id })
      .from(revisionRequests)
      .where(and(eq(revisionRequests.projectId, projectId), eq(revisionRequests.kind, "revision")));
    if (used.length >= project.revisionRounds) {
      return {
        ok: false,
        message: `You've used all ${project.revisionRounds} revision rounds in your package. Message us and we'll quote the extra changes.`,
      };
    }
    const screenshots = await ownAttachments(me, screenshotIds);
    await db
      .insert(revisionRequests)
      .values({ clientId: me.id, projectId, kind: "revision", description, screenshots });
    if (screenshots.length) {
      await db
        .update(projectFiles)
        .set({ projectId })
        .where(
          inArray(
            projectFiles.id,
            screenshots.map((s) => s.fileId),
          ),
        );
    }
    after(() =>
      notifyTeam({
        subject: `Revision request: ${project.title}`,
        title: `${me.name} asked for changes (round ${used.length + 1} of ${project.revisionRounds})`,
        body: description,
        href: `/admin/client-projects/${projectId}`,
      }),
    );
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { ok: true, message: "Revision request sent" };
  });
}

export async function requestCareChange(input: { description: string }): Promise<Result> {
  return clientAction(async (me) => {
    const parsed = requestSchema.safeParse({ projectId: null, description: input.description, screenshotIds: [] });
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." };
    const db = await getDb();
    const [plan] = await db.select().from(carePlans).where(eq(carePlans.clientId, me.id));
    if (!plan?.isActive)
      return { ok: false, message: "Changes are part of the care plan, which isn't active on your account." };
    await db
      .insert(revisionRequests)
      .values({ clientId: me.id, projectId: null, kind: "support", description: parsed.data.description });
    after(() =>
      notifyTeam({
        subject: `Care plan request from ${me.name}`,
        title: `${me.name} asked for a change`,
        body: parsed.data.description,
        href: `/admin/clients/${me.id}`,
      }),
    );
    revalidatePath("/dashboard/care-plan");
    return { ok: true, message: "Request sent" };
  });
}

// ── Files ─────────────────────────────────────────────────────────────────────────────────────────────

const recordSchema = z.object({
  url: z.string().url(),
  pathname: z.string().min(1).max(400),
  name: z.string().trim().min(1).max(200),
  projectId: z.number().int().positive().nullable(),
  kind: z.enum(["asset", "attachment"]),
});

export type UploadedFile = Pick<ProjectFile, "id" | "name" | "contentType" | "size" | "kind" | "projectId"> & {
  createdAt: string;
};

/**
 * After a browser uploads straight to Vercel Blob: checks the file is in this client's folder, reads its real
 * size and type from Blob (not from the browser), and records it.
 */
export async function recordUpload(input: z.input<typeof recordSchema>): Promise<Result<UploadedFile>> {
  return clientAction(async (me) => {
    if (storageMode() !== "blob") return { ok: false, message: "Uploads aren't set up." };
    const parsed = recordSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "That upload couldn't be recorded." };
    const { url, pathname, name, projectId, kind } = parsed.data;
    if (!pathname.startsWith(clientFolder(me.id))) return { ok: false, message: "That upload isn't yours." };
    if (projectId && !(await ownProject(me, projectId)))
      return { ok: false, message: "That project isn't in your account." };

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
        clientId: me.id,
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
    if (kind === "asset") revalidatePath("/dashboard/files");
    return { ok: true, data: toUploaded(row) };
  });
}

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

/** Deletes a file the client uploaded. Files our team shared can't be deleted from the client side. */
export async function deleteMyFile(fileId: number): Promise<Result> {
  return clientAction(async (me) => {
    const db = await getDb();
    const [file] = await db
      .select()
      .from(projectFiles)
      .where(and(eq(projectFiles.id, fileId), eq(projectFiles.clientId, me.id), eq(projectFiles.uploadedBy, me.id)));
    if (!file) return { ok: false, message: "That file isn't yours to delete." };
    await db.delete(projectFiles).where(eq(projectFiles.id, file.id));
    after(() => deleteStored([file.url]));
    revalidatePath("/dashboard/files");
    return { ok: true };
  });
}

// ── Saved templates ───────────────────────────────────────────────────────────────────────────────────

/**
 * Saves or unsaves a template (the heart on the public site). Open to any signed-in account; signed-out
 * visitors get { signIn: true } and are sent to sign in first.
 */
export async function setTemplateSaved(
  templateId: number,
  saved: boolean,
): Promise<Result | { ok: false; signIn: true; message: string }> {
  const me = await getCurrentUser();
  if (!me) return { ok: false, signIn: true, message: "Sign in to save templates." };
  if (!Number.isSafeInteger(templateId) || templateId < 1)
    return { ok: false, message: "That template doesn't exist." };
  const db = await getDb();
  const [tpl] = await db.select({ id: templates.id }).from(templates).where(eq(templates.id, templateId));
  if (!tpl) return { ok: false, message: "That template doesn't exist." };
  if (saved) {
    await db.insert(savedTemplates).values({ userId: me.id, templateId }).onConflictDoNothing();
  } else {
    await db
      .delete(savedTemplates)
      .where(and(eq(savedTemplates.userId, me.id), eq(savedTemplates.templateId, templateId)));
  }
  revalidatePath("/dashboard/saved");
  return { ok: true };
}

// ── Notifications ─────────────────────────────────────────────────────────────────────────────────────

export async function markNotificationsRead(ids: number[] | "all"): Promise<Result> {
  const me = await getCurrentUser();
  if (!me) return { ok: false, message: "You're signed out." };
  const db = await getDb();
  const mine = and(eq(notifications.userId, me.id), isNull(notifications.readAt));
  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(ids === "all" ? mine : and(mine, inArray(notifications.id, ids.filter(Number.isSafeInteger).slice(0, 100))));
  return { ok: true };
}

const prefsSchema = z.object({
  milestone: z.boolean(),
  message: z.boolean(),
  file: z.boolean(),
  invoice: z.boolean(),
  revision: z.boolean(),
});

export async function updateNotificationPreferences(input: z.input<typeof prefsSchema>): Promise<Result> {
  return clientAction(async (me) => {
    const parsed = prefsSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Those settings couldn't be saved." };
    await (
      await getDb()
    )
      .insert(notificationPreferences)
      .values({ userId: me.id, ...parsed.data })
      .onConflictDoUpdate({ target: notificationPreferences.userId, set: parsed.data });
    return { ok: true, message: "Notification settings saved" };
  });
}

// ── Profile ───────────────────────────────────────────────────────────────────────────────────────────

const profileSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(120, "Keep it under 120 characters."),
  businessName: z.string().trim().max(160, "Keep it under 160 characters."),
  avatarFileId: z.number().int().positive().nullable().optional(),
  removeAvatar: z.boolean().optional(),
});

export async function updateProfile(input: z.input<typeof profileSchema>): Promise<Result> {
  return clientAction(async (me) => {
    const parsed = profileSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." };
    const { name, businessName, avatarFileId, removeAvatar } = parsed.data;
    const db = await getDb();
    let image: string | null | undefined;
    if (avatarFileId) {
      const [file] = await db
        .select()
        .from(projectFiles)
        .where(and(eq(projectFiles.id, avatarFileId), eq(projectFiles.clientId, me.id)));
      if (!file || !/^image\/(png|jpeg|webp|avif|gif)$/.test(file.contentType)) {
        return { ok: false, message: "Use a PNG, JPG, WebP or GIF image for your photo." };
      }
      image = `/api/files/${file.id}`;
    } else if (removeAvatar) {
      image = null;
    }
    await db
      .update(user)
      .set({ name, businessName: businessName || null, ...(image !== undefined ? { image } : {}) })
      .where(eq(user.id, me.id));
    revalidatePath("/dashboard", "layout");
    return { ok: true, message: "Profile saved" };
  });
}

/** For accounts made with Google: adds a password so email sign-in (and two-factor) work too. */
export async function setFirstPassword(newPassword: string): Promise<Result> {
  return clientAction(async (me) => {
    if (typeof newPassword !== "string" || newPassword.length < 8 || newPassword.length > 128) {
      return { ok: false, message: "Use 8 to 128 characters." };
    }
    const h = await headers();
    const auth = await getAuth();
    try {
      await auth.api.setPassword({ body: { newPassword }, headers: h });
    } catch {
      return { ok: false, message: "This account already has a password. Change it instead." };
    }
    await logActivity({ action: "password_set", userId: me.id, headers: h });
    revalidatePath("/dashboard/settings");
    return { ok: true, message: "Password set" };
  });
}
