import { desc, eq, gt, and } from "drizzle-orm";
import type { Metadata } from "next";
import { Suspense } from "react";
import { DangerZone } from "@/components/dashboard/settings/danger-zone";
import { NotificationSettings } from "@/components/dashboard/settings/notification-settings";
import { ProfileForm } from "@/components/dashboard/settings/profile-form";
import { EmailForm, GoogleConnection, PasswordForm, TwoFactorSettings } from "@/components/dashboard/settings/security";
import { DeviceList } from "@/components/dashboard/settings/device-list";
import { PageSkeleton } from "@/components/dashboard/skeletons";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { googleCredentials } from "@/lib/auth/server";
import { getSession, requireClient } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { account, session } from "@/lib/db/schema";
import { myNotificationPreferences } from "@/lib/db/workspace";
import { blobAccess, storageMode } from "@/lib/storage";
import { describeDevice } from "@/lib/user-agent";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Settings />
    </Suspense>
  );
}

const sections = [
  ["profile", "Profile"],
  ["sign-in", "Sign-in and security"],
  ["devices", "Devices"],
  ["notifications", "Notifications"],
  ["data", "Your data"],
] as const;

async function Settings() {
  const me = await requireClient("/dashboard/settings");
  const current = await getSession();
  const db = await getDb();
  const [accounts, sessions, prefs] = await Promise.all([
    db.select({ id: account.id, providerId: account.providerId }).from(account).where(eq(account.userId, me.id)),
    db
      .select({
        id: session.id,
        userAgent: session.userAgent,
        createdAt: session.createdAt,
        updatedAt: session.updatedAt,
      })
      .from(session)
      .where(and(eq(session.userId, me.id), gt(session.expiresAt, new Date())))
      .orderBy(desc(session.updatedAt)),
    myNotificationPreferences(me.id),
  ]);
  const hasPassword = accounts.some((a) => a.providerId === "credential");
  const googleAccount = accounts.find((a) => a.providerId === "google");
  const googleAvailable = Boolean(googleCredentials());

  return (
    <div>
      <PageHeader title="Settings" description="Your profile, how you sign in, and what we email you about." />

      <div className="grid gap-10 xl:grid-cols-[12rem_minmax(0,1fr)]">
        <nav aria-label="Settings sections" className="hidden xl:block">
          <ul className="sticky top-24 space-y-1 text-base">
            {sections.map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="block rounded-field px-3 py-2 text-muted transition-colors hover:bg-raised hover:text-fg"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="max-w-3xl space-y-12">
          <section id="profile" aria-labelledby="profile-heading" className="scroll-mt-24 space-y-5">
            <h2 id="profile-heading" className="type-heading text-2xl">
              Profile
            </h2>
            <Panel>
              <ProfileForm
                user={{ id: me.id, name: me.name, businessName: me.businessName, image: me.image }}
                storage={{ mode: storageMode(), access: blobAccess() }}
              />
            </Panel>
          </section>

          <section id="sign-in" aria-labelledby="sign-in-heading" className="scroll-mt-24 space-y-5">
            <h2 id="sign-in-heading" className="type-heading text-2xl">
              Sign-in and security
            </h2>
            <Panel title="Email address" id="email">
              <EmailForm email={me.email} />
            </Panel>
            <Panel title={hasPassword ? "Password" : "Add a password"} id="password">
              <PasswordForm hasPassword={hasPassword} context={[me.name, me.email]} />
            </Panel>
            {(googleAvailable || googleAccount) && (
              <Panel title="Google" id="google">
                <GoogleConnection
                  accountId={googleAccount?.id ?? null}
                  canUnlink={hasPassword}
                  available={googleAvailable}
                />
              </Panel>
            )}
            <Panel title="Two-factor authentication" id="two-factor">
              <TwoFactorSettings enabled={me.twoFactorEnabled} hasPassword={hasPassword} />
            </Panel>
          </section>

          <section id="devices" aria-labelledby="devices-heading" className="scroll-mt-24 space-y-5">
            <div>
              <h2 id="devices-heading" className="type-heading text-2xl">
                Devices
              </h2>
              <p className="mt-2 text-base text-muted">
                Where you&apos;re signed in. Sign out of any you don&apos;t recognise.
              </p>
            </div>
            <DeviceList
              devices={sessions.map((s) => ({
                id: s.id,
                label: describeDevice(s.userAgent),
                signedInAt: s.createdAt.toISOString(),
                lastActiveAt: s.updatedAt.toISOString(),
                current: s.id === current?.session.id,
              }))}
            />
          </section>

          <section id="notifications" aria-labelledby="notifications-heading" className="scroll-mt-24 space-y-5">
            <div>
              <h2 id="notifications-heading" className="type-heading text-2xl">
                Notifications
              </h2>
              <p className="mt-2 text-base text-muted">
                Everything shows up under the bell here. Choose what we also send to {me.email}.
              </p>
            </div>
            <Panel>
              <NotificationSettings
                initial={{
                  milestone: prefs.milestone,
                  message: prefs.message,
                  file: prefs.file,
                  invoice: prefs.invoice,
                  revision: prefs.revision,
                }}
              />
            </Panel>
          </section>

          <section id="data" aria-labelledby="data-heading" className="scroll-mt-24 space-y-5">
            <h2 id="data-heading" className="type-heading text-2xl">
              Your data
            </h2>
            <DangerZone hasPassword={hasPassword} email={me.email} />
          </section>
        </div>
      </div>
    </div>
  );
}
