import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthHeading } from "@/components/auth/auth-card";
import { InviteForm } from "@/components/auth/invite-form";
import { AuthSkeleton } from "@/components/auth/redirect-if-signed-in";
import { ButtonLink } from "@/components/ui/button";
import { readInvite } from "@/lib/auth/tokens";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Set your password" };

export default function InvitePage({ params }: PageProps<"/invite/[token]">) {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <InviteBody params={params} />
    </Suspense>
  );
}

async function InviteBody({ params }: { params: PageProps<"/invite/[token]">["params"] }) {
  const { token } = await params;
  const invite = await readInvite(token);

  if (!invite) {
    return (
      <div>
        <AuthHeading title="This invite has expired">
          Invite links work for 7 days, once. Email us at {site.inquiryEmail} and we&apos;ll send a new one.
        </AuthHeading>
        <ButtonLink href="/login" variant="secondary" size="lg" className="w-full">
          I already have a password
        </ButtonLink>
      </div>
    );
  }
  if (invite.hasPassword) {
    return (
      <div>
        <AuthHeading title="You're already set up">Sign in with your email and password.</AuthHeading>
        <ButtonLink href="/login" size="lg" className="w-full">
          Sign in
        </ButtonLink>
      </div>
    );
  }
  return <InviteForm token={token} name={invite.name} email={invite.email} />;
}
