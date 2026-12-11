import type { Metadata } from "next";
import { Suspense } from "react";
import { RedirectIfSignedIn } from "@/components/auth/redirect-if-signed-in";
import { SignupForm } from "@/components/auth/signup-form";
import { googleCredentials } from "@/lib/auth/server";

export const metadata: Metadata = { title: "Create an account", alternates: { canonical: "/signup" } };

export default function SignupPage({ searchParams }: PageProps<"/signup">) {
  return (
    <>
      {/* Per request, beside the prerendered form rather than in front of it (see the sign-in page). */}
      <Suspense fallback={null}>
        <RedirectIfSignedIn searchParams={searchParams} />
      </Suspense>
      <SignupForm googleEnabled={Boolean(googleCredentials())} />
    </>
  );
}
