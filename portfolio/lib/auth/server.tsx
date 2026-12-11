import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware, isAPIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { magicLink, twoFactor } from "better-auth/plugins";
import { and, eq, isNull } from "drizzle-orm";
import { after } from "next/server";
import { ExistingAccountEmail, MagicLinkEmail, ResetPasswordEmail, VerifyEmail } from "@/emails/auth";
import { emailKey, lockoutMinutesLeft, logActivity } from "@/lib/activity";
import { getDb, type Database } from "@/lib/db/client";
import {
  account,
  activityLog,
  inquiries,
  rateLimit,
  session,
  twoFactor as twoFactorTable,
  user,
  verification,
} from "@/lib/db/schema";
import { sendMail } from "@/lib/mailer";
import { site } from "@/lib/site";
import { userAdditionalFields } from "./fields";

/** The cookies start with this: "sv.session_token" (with "__Secure-" in front over HTTPS). */
export const COOKIE_PREFIX = "sv";

export function googleCredentials() {
  const clientId = process.env.GOOGLE_CLIENT_ID || process.env.AUTH_GOOGLE_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || process.env.AUTH_GOOGLE_SECRET;
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

export function authSecret(): string | undefined {
  return process.env.BETTER_AUTH_SECRET || process.env.AUTH_SECRET || undefined;
}

/** True when there's a secret and a database: everything sign-in needs. Google and email are optional extras. */
export function authConfigured(): boolean {
  return Boolean(authSecret() && process.env.DATABASE_URL);
}

const hostOf = (url?: string) => {
  try {
    return url ? new URL(url.includes("://") ? url : `https://${url}`).host : null;
  } catch {
    return null;
  }
};

/**
 * Where links in emails point and which hosts may call the API. BETTER_AUTH_URL pins it; otherwise it follows
 * the request, limited to this site's own addresses (the live domain, this Vercel deployment, and localhost
 * off Vercel).
 */
function baseURL() {
  if (process.env.BETTER_AUTH_URL) return process.env.BETTER_AUTH_URL;
  const hosts = [
    hostOf(process.env.NEXT_PUBLIC_SITE_URL),
    hostOf(process.env.VERCEL_URL),
    hostOf(process.env.VERCEL_BRANCH_URL),
    hostOf(process.env.VERCEL_PROJECT_PRODUCTION_URL),
  ].filter((h): h is string => Boolean(h));
  if (!process.env.VERCEL) hosts.push("localhost:*", "127.0.0.1:*");
  return { allowedHosts: [...new Set(hosts)], protocol: "auto" as const, fallback: process.env.NEXT_PUBLIC_SITE_URL };
}

/**
 * Admin sessions may only come from a password sign-in (which the two-factor step then guards) or from the
 * two-factor endpoints themselves. Google and magic-link sign-ins skip two-factor, so they're refused for admins.
 */
function adminMayCreateSession(path: string | undefined): boolean {
  if (!path) return true; // Server-internal, not a sign-in.
  return path === "/sign-in/email" || path === "/change-password" || path.startsWith("/two-factor/");
}

/** How the session was started, for the activity log and "You last signed in with…". */
function methodOf(path: string | undefined): string {
  if (!path) return "server";
  if (path.startsWith("/callback/") || path.startsWith("/sign-in/social")) return "google";
  if (path.startsWith("/magic-link")) return "magic-link";
  if (path.startsWith("/two-factor/")) return "password";
  if (path === "/verify-email") return "email-link";
  return "password";
}

/** Links contact-form inquiries sent from this (verified) email to the account. */
export async function claimInquiries(db: Database, userId: string, email: string) {
  await db
    .update(inquiries)
    .set({ userId })
    .where(and(eq(inquiries.email, email.toLowerCase()), isNull(inquiries.userId)));
}

function createAuth(db: Database) {
  const google = googleCredentials();
  const siteUrl = site.url;

  return betterAuth({
    appName: site.name,
    secret: authSecret(),
    baseURL: baseURL(),
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: { user, session, account, verification, twoFactor: twoFactorTable, rateLimit },
    }),

    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      resetPasswordTokenExpiresIn: 60 * 60,
      revokeSessionsOnPasswordReset: true,
      async sendResetPassword({ user: u, url }) {
        await sendMail({
          to: u.email,
          subject: "Choose a new password",
          react: <ResetPasswordEmail name={u.name} url={url} siteUrl={siteUrl} />,
        });
      },
      async onPasswordReset({ user: u }, request) {
        await logActivity({ action: "password_reset", userId: u.id, headers: request?.headers });
      },
      // Sign-up with an email that already has an account looks the same as a new one to the visitor; the
      // owner gets this email instead. That way the form never reveals who has an account.
      async onExistingUserSignUp({ user: u }) {
        await sendMail({
          to: u.email,
          subject: "You already have an account",
          react: <ExistingAccountEmail name={u.name} url={`${siteUrl}/login`} siteUrl={siteUrl} />,
        });
      },
    },

    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: true,
      autoSignInAfterVerification: true,
      expiresIn: 60 * 60 * 24,
      async sendVerificationEmail({ user: u, url }) {
        await sendMail({
          to: u.email,
          subject: "Confirm your email",
          react: <VerifyEmail name={u.name} url={url} siteUrl={siteUrl} />,
        });
      },
      async afterEmailVerification(u, request) {
        await claimInquiries(db, u.id, u.email);
        await logActivity({ action: "email_verified", userId: u.id, headers: request?.headers });
      },
    },

    socialProviders: google ? { google: { ...google, prompt: "select_account" } } : {},

    account: {
      accountLinking: {
        enabled: true,
        // Google confirms the address, so it may join an existing, already-verified account with the same email.
        trustedProviders: ["google"],
      },
    },

    session: {
      expiresIn: 60 * 60 * 24 * 30,
      // Sliding expiry: each day of use pushes the 30 days forward.
      updateAge: 60 * 60 * 24,
    },

    user: {
      additionalFields: userAdditionalFields,
      changeEmail: { enabled: true },
      deleteUser: {
        enabled: true,
        async beforeDelete(u) {
          if ((u as { role?: string }).role === "admin") {
            throw new APIError("FORBIDDEN", { message: "Admin accounts can't be deleted from Settings." });
          }
          const { deleteClientFiles } = await import("@/lib/client-data");
          await deleteClientFiles(u.id);
        },
        async afterDelete(u) {
          // The security log goes with the account. One line stays, with no personal details, to show it was deleted.
          await db.delete(activityLog).where(eq(activityLog.userId, u.id));
          await logActivity({ action: "account_deleted", userId: u.id });
        },
      },
    },

    rateLimit: {
      // Off in development. The end-to-end tests sign up and in dozens of times from one address, so their
      // server may turn it off too, but only on a local PGlite database: never on a real one.
      enabled:
        process.env.NODE_ENV === "production" &&
        !(process.env.E2E_NO_RATE_LIMIT === "1" && process.env.DATABASE_URL?.startsWith("pglite:")),
      storage: "database",
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 10 },
        "/sign-up/email": { window: 60 * 10, max: 10 },
        "/sign-in/magic-link": { window: 60 * 5, max: 5 },
        "/request-password-reset": { window: 60 * 5, max: 5 },
        "/send-verification-email": { window: 60, max: 3 },
        "/reset-password": { window: 60 * 5, max: 10 },
      },
    },

    advanced: {
      cookiePrefix: COOKIE_PREFIX,
      // Email sends run after the response, so they can't slow it down (or hint at which emails exist).
      backgroundTasks: { handler: (promise) => after(promise) },
    },

    databaseHooks: {
      user: {
        create: {
          async after(u) {
            // Google sign-ups arrive already verified.
            if (u.emailVerified) await claimInquiries(db, u.id, u.email);
          },
        },
      },
      session: {
        create: {
          async before(s, ctx) {
            const [row] = await db.select({ role: user.role }).from(user).where(eq(user.id, s.userId));
            if (row?.role === "admin" && !adminMayCreateSession(ctx?.path)) {
              // Links opened in the browser (magic link, Google's callback) shouldn't end on a raw error: send the
              // admin back to sign-in with the reason. A real 302 here; a redirect from an after-hook keeps the 403.
              const path = ctx?.path ?? "";
              if (path === "/magic-link/verify" || path.startsWith("/callback/")) {
                throw new APIError("FOUND", undefined, { Location: "/login?error=ADMIN_PASSWORD_ONLY" });
              }
              throw new APIError("FORBIDDEN", {
                message: "Admin accounts sign in with email, password and an authenticator code.",
                code: "ADMIN_PASSWORD_ONLY",
              });
            }
          },
          async after(s, ctx) {
            const [row] = await db.select({ email: user.email }).from(user).where(eq(user.id, s.userId));
            await logActivity({
              action: "sign_in",
              userId: s.userId,
              detail: { method: methodOf(ctx?.path), emailKey: row ? emailKey(row.email) : null },
              headers: ctx?.request?.headers ?? ctx?.headers,
            });
          },
        },
      },
    },

    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== "/sign-in/email") return;
        const email = (ctx.body as { email?: unknown } | undefined)?.email;
        if (typeof email !== "string") return;
        const minutes = await lockoutMinutesLeft(email);
        if (minutes > 0) {
          throw new APIError("TOO_MANY_REQUESTS", {
            message: `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}, or reset your password.`,
            code: "LOCKED_OUT",
          });
        }
      }),
      after: createAuthMiddleware(async (ctx) => {
        const returned = ctx.context.returned;
        const failed = isAPIError(returned);
        const headers = ctx.request?.headers ?? ctx.headers;
        const sessionUserId = ctx.context.session?.user.id ?? null;

        if (ctx.path === "/sign-in/email" && failed && returned.statusCode === 401) {
          const email = (ctx.body as { email?: unknown } | undefined)?.email;
          if (typeof email === "string") {
            await logActivity({ action: "sign_in_failed", detail: { emailKey: emailKey(email) }, headers });
          }
        }
        if (failed) return;
        if (ctx.path === "/change-password") {
          await logActivity({ action: "password_changed", userId: sessionUserId, headers });
        } else if (ctx.path === "/two-factor/enable" || ctx.path === "/two-factor/disable") {
          await logActivity({
            action: ctx.path.endsWith("enable") ? "two_factor_enabled" : "two_factor_disabled",
            userId: sessionUserId,
            headers,
          });
        } else if (ctx.path === "/revoke-sessions" || ctx.path === "/revoke-other-sessions") {
          await logActivity({ action: "signed_out_everywhere", userId: sessionUserId, headers });
        } else if (ctx.path === "/unlink-account") {
          await logActivity({ action: "google_unlinked", userId: sessionUserId, headers });
        }
      }),
    },

    plugins: [
      twoFactor({
        issuer: site.name,
        backupCodeOptions: { amount: 10, length: 10 },
      }),
      magicLink({
        expiresIn: 60 * 10,
        // Magic links sign in existing accounts only. New accounts start at /signup.
        disableSignUp: true,
        async sendMagicLink({ email, url }) {
          await sendMail({
            to: email,
            subject: "Your sign-in link",
            react: <MagicLinkEmail url={url} siteUrl={siteUrl} />,
          });
        },
      }),
      // Last, so cookies set by auth.api calls inside Server Actions reach the browser.
      nextCookies(),
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;

let instance: Promise<Auth> | null = null;

/** The Better Auth instance, created on first use (the database connection is opened lazily too). */
export function getAuth(): Promise<Auth> {
  instance ??= getDb().then(createAuth);
  return instance;
}
