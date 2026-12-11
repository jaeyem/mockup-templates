import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminTwoFactor } from "@/components/admin/admin-two-factor";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { VertexMark } from "@/components/site/logo";
import { requireAdminPage } from "@/lib/auth/session";

export const instant = false;
export const metadata: Metadata = { title: "Set up two-factor" };

/** Admins must turn on two-factor before anything else in /admin opens. */
export default function AdminTwoFactorPage() {
  return (
    <main id="main" className="mx-auto max-w-2xl px-5 py-16">
      <div className="mb-10 flex items-center justify-between gap-4">
        <span className="flex items-center gap-2.5 text-xl font-semibold">
          <VertexMark className="h-5" />
          Admin
        </span>
        <SignOutButton className="text-base text-muted hover:text-fg" />
      </div>
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <Body />
      </Suspense>
    </main>
  );
}

async function Body() {
  const admin = await requireAdminPage({ allowWithoutTwoFactor: true });
  return (
    <>
      <h1 className="type-heading text-4xl md:text-5xl">Set up two-factor</h1>
      <p className="mt-3 text-lg text-muted">
        Admin accounts need a code from an authenticator app as well as a password. It takes a minute, once.
      </p>
      <div className="mt-10">
        <AdminTwoFactor alreadyOn={admin.twoFactorEnabled} />
      </div>
    </>
  );
}
