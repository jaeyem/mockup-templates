"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { TextLink } from "@/components/ui/button";
import { authClient, rememberMethod } from "@/lib/auth/client";
import { authErrorMessage } from "@/lib/auth/messages";
import { safeNext } from "@/lib/safe-next";
import { useSearchParam } from "@/lib/use-search-param";
// Set by the contact form's "Create an account to track your request" (see contact-form.tsx).
import { SIGNUP_PREFILL_KEY, type SignupPrefill as Prefill } from "@/lib/signup-prefill";
import { AuthHeading } from "./auth-card";
import { Field, FormAlert, inputClass, PasswordField, SubmitButton, type SubmitState } from "./fields";
import { GoogleButton, OrDivider, ResendVerification } from "./shared";

const empty = "{}";
const noop = () => () => {};

function readPrefill(): string {
  try {
    return sessionStorage.getItem(SIGNUP_PREFILL_KEY) ?? empty;
  } catch {
    return empty;
  }
}

function usePrefill(): Partial<Prefill> {
  const raw = useSyncExternalStore(noop, readPrefill, () => empty);
  try {
    return JSON.parse(raw) as Partial<Prefill>;
  } catch {
    return {};
  }
}

/** Name, email and password, or Google. A confirmation email comes next; the dashboard opens once it's clicked. */
export function SignupForm({ googleEnabled }: { googleEnabled: boolean }) {
  const next = safeNext(useSearchParam("next"));
  const prefill = usePrefill();

  const [nameInput, setName] = useState<string | null>(null);
  const [emailInput, setEmail] = useState<string | null>(null);
  const name = nameInput ?? prefill.name ?? "";
  const email = emailInput ?? prefill.email ?? "";
  const [password, setPassword] = useState("");
  const [state, setState] = useState<SubmitState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [sentTo, setSentTo] = useState<string | null>(null);

  const verifyCallback = `/verify-email?next=${encodeURIComponent(next === "/dashboard" ? "/dashboard?welcome=1" : next)}`;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const errs: typeof fieldErrors = {};
    if (!name.trim()) errs.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = "Enter an email address like name@business.com.";
    if (password.length < 8) errs.password = "Use at least 8 characters.";
    setFieldErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`signup-${Object.keys(errs)[0]}`)?.focus();
      return;
    }

    setState("loading");
    const { error: err } = await authClient.signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
      callbackURL: verifyCallback,
    });
    if (err) {
      setState("idle");
      if (err.code === "PASSWORD_TOO_SHORT" || err.code === "PASSWORD_TOO_LONG") {
        return setFieldErrors({ password: authErrorMessage(err) });
      }
      return setError(authErrorMessage(err, "Your account couldn't be created. Try again in a moment."));
    }
    rememberMethod("password");
    try {
      sessionStorage.removeItem(SIGNUP_PREFILL_KEY);
    } catch {}
    setState("done");
    setSentTo(email.trim());
  }

  if (sentTo) {
    return (
      <div>
        <AuthHeading title="Check your inbox">
          We&apos;ve sent a link to <strong className="font-medium text-fg">{sentTo}</strong>. Click it to confirm your
          email and open your dashboard. It works for 24 hours.
        </AuthHeading>
        <ResendVerification email={sentTo} callbackURL={verifyCallback} startCooling />
        <p className="mt-8 text-base text-muted">
          Wrong address?{" "}
          <button
            type="button"
            onClick={() => {
              setSentTo(null);
              setState("idle");
            }}
            className="font-medium text-fg underline decoration-line-strong underline-offset-[6px] hover:decoration-accent"
          >
            Start again
          </button>
        </p>
      </div>
    );
  }

  return (
    <div>
      <AuthHeading title="Create your account">
        {prefill.email
          ? "We've filled in your details from the contact form. Your request will be waiting in your dashboard."
          : "Follow your project, share files and message us in one place."}
      </AuthHeading>

      {error && (
        <div className="mb-6">
          <FormAlert>{error}</FormAlert>
        </div>
      )}

      {googleEnabled && (
        <>
          <GoogleButton next={next} label="Sign up with Google" onError={setError} />
          <OrDivider />
        </>
      )}

      <form method="post" onSubmit={onSubmit} noValidate className="space-y-5">
        <Field label="Your name" htmlFor="signup-name" error={fieldErrors.name}>
          <input
            id="signup-name"
            name="name"
            autoComplete="name"
            required
            maxLength={120}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) setFieldErrors((f) => ({ ...f, name: undefined }));
            }}
            aria-invalid={fieldErrors.name ? true : undefined}
            aria-describedby={fieldErrors.name ? "signup-name-error" : undefined}
            className={inputClass}
          />
        </Field>
        <Field label="Email" htmlFor="signup-email" error={fieldErrors.email}>
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((f) => ({ ...f, email: undefined }));
            }}
            aria-invalid={fieldErrors.email ? true : undefined}
            aria-describedby={fieldErrors.email ? "signup-email-error" : undefined}
            className={inputClass}
          />
        </Field>
        <PasswordField
          id="signup-password"
          value={password}
          onChange={(value) => {
            setPassword(value);
            if (fieldErrors.password) setFieldErrors((f) => ({ ...f, password: undefined }));
          }}
          error={fieldErrors.password}
          isNew
          context={[name, email.split("@")[0] ?? ""]}
        />
        <SubmitButton state={state}>Create account</SubmitButton>
        <p className="text-sm text-muted">
          By creating an account you agree to our <TextLink href="/terms">Terms</TextLink> and{" "}
          <TextLink href="/privacy">Privacy Policy</TextLink>.
        </p>
      </form>

      <p className="mt-10 border-t border-line pt-6 text-base text-muted">
        Already have an account?{" "}
        <TextLink
          href={next === "/dashboard" ? "/login" : `/login?next=${encodeURIComponent(next)}`}
          className="text-fg"
        >
          Sign in
        </TextLink>
      </p>
    </div>
  );
}
