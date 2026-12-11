import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { RedirectIfSignedIn } from "@/components/auth/redirect-if-signed-in";
import { googleCredentials } from "@/lib/auth/server";

export const metadata: Metadata = { title: "Sign in", alternates: { canonical: "/login" } };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <>
      {/* The session check runs per request, beside the form rather than in front of it: the form is part
          of the prerendered page, so it paints at once. */}
      <Suspense fallback={null}>
        <RedirectIfSignedIn searchParams={searchParams} />
      </Suspense>
      <LoginForm googleEnabled={Boolean(googleCredentials())} />
    </>
  );
}
