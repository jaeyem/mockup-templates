import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthHeading } from "@/components/auth/auth-card";
import { AuthSkeleton } from "@/components/auth/redirect-if-signed-in";
import { ResetForm } from "@/components/auth/reset-form";
import { ButtonLink } from "@/components/ui/button";
import { resetTokenEmail } from "@/lib/auth/tokens";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <ResetBody searchParams={searchParams} />
    </Suspense>
  );
}

async function ResetBody({ searchParams }: { searchParams: PageProps<"/reset-password">["searchParams"] }) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";
  const email = token && !params.error ? await resetTokenEmail(token) : null;

  if (!email) {
    return (
      <div>
        <AuthHeading title="This link has expired">
          Reset links work for 1 hour, once. Ask for a new one and use the newest email.
        </AuthHeading>
        <ButtonLink href="/forgot-password" size="lg" className="w-full">
          Send a new link
        </ButtonLink>
      </div>
    );
  }
  return <ResetForm token={token} email={email} />;
}
