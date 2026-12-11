"use client";

import { AnimatePresence, m } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { TextLink } from "@/components/ui/button";
import { authClient, rememberMethod } from "@/lib/auth/client";
import { authErrorMessage, redirectErrorMessage } from "@/lib/auth/messages";
import { safeNext } from "@/lib/safe-next";
import { useSearchParam } from "@/lib/use-search-param";
import { AuthHeading } from "./auth-card";
import { Field, FormAlert, inputClass, PasswordField, SubmitButton, type SubmitState } from "./fields";
import { GoogleButton, LastUsedBadge, OrDivider, ResendVerification, useLastMethod } from "./shared";

type Mode = "password" | "link";

const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.2 } };

/**
 * Sign in with a password, Google or an emailed link. Remembers which one this device used last, and goes
 * back to the page the person came from (?next=, internal pages only).
 */
export function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const next = safeNext(useSearchParam("next"));
  const justReset = useSearchParam("reset") === "1";
  const last = useLastMethod();

  const [mode, setMode] = useState<Mode | null>(null);
  const activeMode: Mode = mode ?? (last === "magic-link" ? "link" : "password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [state, setState] = useState<SubmitState>("idle");
  // An error this page was sent back with (from Google or an expired link) shows until the next attempt.
  const urlError = redirectErrorMessage(useSearchParam("error"));
  const [attempted, setAttempted] = useState(false);
  const [ownError, setError] = useState<string | null>(null);
  const error = ownError ?? (attempted ? null : urlError);
  const [unverified, setUnverified] = useState(false);
  const [linkSentTo, setLinkSentTo] = useState<string | null>(null);

  const verifyCallback = `/verify-email?next=${encodeURIComponent(next)}`;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setAttempted(true);
    setError(null);
    setUnverified(false);
    if (!email.trim()) return setError("Enter your email.");
    if (activeMode === "password" && !password) return setError("Enter your password, or use a sign-in link instead.");
    setState("loading");

    if (activeMode === "link") {
      const { error: err } = await authClient.signIn.magicLink({
        email,
        callbackURL: next,
        errorCallbackURL: "/login",
      });
      setState("idle");
      if (err) return setError(authErrorMessage(err));
      rememberMethod("magic-link");
      setLinkSentTo(email);
      return;
    }

    const { data, error: err } = await authClient.signIn.email({
      email,
      password,
      rememberMe: true,
      // Where to go after signing in. Also where a fresh confirmation link lands, for unconfirmed accounts.
      callbackURL: next,
    });
    if (err) {
      setState("idle");
      if (err.code === "EMAIL_NOT_VERIFIED") return setUnverified(true);
      return setError(authErrorMessage(err));
    }
    rememberMethod("password");
    if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) {
      router.push(`/two-factor?next=${encodeURIComponent(next)}`);
      return;
    }
    setState("done");
    router.replace(next);
    router.refresh();
  }

  if (linkSentTo) {
    return (
      <div>
        <AuthHeading title="Check your inbox">
          If there&apos;s an account for <strong className="font-medium text-fg">{linkSentTo}</strong>, a sign-in link
          is on its way. It works for 10 minutes.
        </AuthHeading>
        <button
          type="button"
          onClick={() => setLinkSentTo(null)}
          className="font-medium underline decoration-line-strong underline-offset-[6px] hover:decoration-accent"
        >
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <div>
      <AuthHeading title="Sign in">
        {next.startsWith("/dashboard/start")
          ? "Then tell us about your project."
          : "Track your project, files, messages and invoices."}
      </AuthHeading>

      <div className="space-y-4">
        {justReset && !error && (
          <FormAlert tone="success">Your password is changed. Sign in with the new one.</FormAlert>
        )}
        {error && <FormAlert>{error}</FormAlert>}
        {unverified && (
          <FormAlert tone="info">
            <p>
              Confirm your email first. We&apos;ve sent a new link to <strong className="font-medium">{email}</strong>.
            </p>
            <div className="mt-2">
              <ResendVerification email={email} callbackURL={verifyCallback} startCooling />
            </div>
          </FormAlert>
        )}
      </div>

      {googleEnabled && (
        <>
          <div className={error || unverified ? "mt-6" : undefined}>
            <GoogleButton next={next} last={last === "google"} onError={setError} />
          </div>
          <OrDivider />
        </>
      )}

      <form
        method="post"
        onSubmit={onSubmit}
        noValidate
        className={googleEnabled || error ? "space-y-5" : "mt-2 space-y-5"}
      >
        <Field
          label="Email"
          htmlFor="login-email"
          aside={activeMode === "password" && last === "password" ? <LastUsedBadge /> : null}
        >
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            inputMode="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </Field>

        <AnimatePresence mode="popLayout" initial={false}>
          {activeMode === "password" ? (
            <m.div key="password" {...fade}>
              <PasswordField
                id="login-password"
                value={password}
                onChange={setPassword}
                aside={
                  <Link
                    href="/forgot-password"
                    className="text-sm text-muted underline-offset-4 hover:text-fg hover:underline"
                  >
                    Forgot your password?
                  </Link>
                }
              />
            </m.div>
          ) : (
            <m.p key="link" {...fade} className="text-base text-muted">
              We&apos;ll email you a link that signs you in. No password needed.
              {last === "magic-link" && (
                <span className="ml-2 align-middle">
                  <LastUsedBadge />
                </span>
              )}
            </m.p>
          )}
        </AnimatePresence>

        <SubmitButton state={state}>{activeMode === "password" ? "Sign in" : "Email me a link"}</SubmitButton>
      </form>

      <button
        type="button"
        onClick={() => {
          setAttempted(true);
          setError(null);
          setMode(activeMode === "password" ? "link" : "password");
        }}
        className="mt-5 text-base font-medium text-muted underline decoration-line-strong underline-offset-[6px] transition-colors hover:text-fg hover:decoration-accent"
      >
        {activeMode === "password" ? "Email me a sign-in link instead" : "Use my password instead"}
      </button>

      <p className="mt-10 border-t border-line pt-6 text-base text-muted">
        New here?{" "}
        <TextLink
          href={next === "/dashboard" ? "/signup" : `/signup?next=${encodeURIComponent(next)}`}
          className="text-fg"
        >
          Create an account
        </TextLink>
      </p>
    </div>
  );
}
