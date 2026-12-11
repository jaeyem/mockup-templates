import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthHeading } from "@/components/auth/auth-card";
import { AuthSkeleton } from "@/components/auth/redirect-if-signed-in";
import { ButtonLink } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth/session";
import { safeNext } from "@/lib/safe-next";

export const metadata: Metadata = { title: "Confirm your email" };

/** Where the confirmation link lands. Signed in by the link, so normally it goes straight on to the dashboard. */
export default function VerifyEmailPage({ searchParams }: PageProps<"/verify-email">) {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <VerifyBody searchParams={searchParams} />
    </Suspense>
  );
}

async function VerifyBody({ searchParams }: { searchParams: PageProps<"/verify-email">["searchParams"] }) {
  const [params, user] = await Promise.all([searchParams, getCurrentUser()]);
  const next = safeNext(params.next);

  if (!params.error && user) redirect(next);

  if (params.error) {
    return (
      <div>
        <AuthHeading title="That link didn't work">
          Confirmation links work for 24 hours, once. Sign in and we&apos;ll send you a fresh one.
        </AuthHeading>
        <ButtonLink href={`/login?next=${encodeURIComponent(next)}`} size="lg" className="w-full">
          Sign in
        </ButtonLink>
      </div>
    );
  }
  return (
    <div>
      <AuthHeading title="Email confirmed">Sign in to open your dashboard.</AuthHeading>
      <ButtonLink href={`/login?next=${encodeURIComponent(next)}`} size="lg" className="w-full">
        Sign in
      </ButtonLink>
    </div>
  );
}
