import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { authConfigured } from "@/auth";
import { Button } from "@/components/ui/button";
import { signInWithGoogle } from "@/lib/actions/session";

/** Admin is private and per-request: navigations may block on the session check. */
export const instant = false;

export const metadata: Metadata = { title: "Sign in" };

const errors: Record<string, string> = {
  AccessDenied: "That Google account isn't allowed. Sign in with the address set as ADMIN_EMAIL.",
  Configuration: "Sign-in isn't configured correctly. Check AUTH_SECRET, AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET.",
};

export default function SignInPage({ searchParams }: PageProps<"/admin/sign-in">) {
  return (
    <main className="grid min-h-dvh place-items-center bg-daylight p-6">
      <div className="w-full max-w-sm">
        <h1 className="type-display text-5xl">Admin</h1>
        <Suspense fallback={<div className="mt-8 h-24" />}>
          <SignInBody searchParams={searchParams} />
        </Suspense>
        <Link href="/" className="mt-8 inline-block text-base font-semibold text-slate hover:text-ink">
          <span aria-hidden>‹ </span>Back to the site
        </Link>
      </div>
    </main>
  );
}

async function SignInBody({ searchParams }: { searchParams: PageProps<"/admin/sign-in">["searchParams"] }) {
  const params = await searchParams;
  const error = typeof params.error === "string" ? (errors[params.error] ?? "Sign-in didn't work. Try again.") : null;
  const callbackUrl = typeof params.callbackUrl === "string" ? params.callbackUrl : "/admin";

  if (!authConfigured()) {
    return (
      <div className="mt-6 rounded-control border-l-4 border-signal bg-paper p-4 text-base">
        <p className="font-semibold">Sign-in isn&apos;t set up yet.</p>
        <p className="mt-1 text-slate">
          Add AUTH_SECRET, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET and ADMIN_EMAIL to your environment, then restart. The
          README walks through it.
        </p>
      </div>
    );
  }

  return (
    <>
      <p className="mt-3 text-base text-slate">Only the site owner&apos;s Google account can sign in.</p>
      {error && (
        <p
          role="alert"
          className="mt-6 rounded-control border-l-4 border-danger bg-paper px-4 py-3 text-base text-danger"
        >
          {error}
        </p>
      )}
      <form action={signInWithGoogle} className="mt-8">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <Button type="submit" size="lg" className="w-full [&>span]:w-full">
          Sign in with Google
        </Button>
      </form>
    </>
  );
}
