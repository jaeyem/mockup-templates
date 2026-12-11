"use client";

import { useState, type FormEvent } from "react";
import { TextLink } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";
import { authErrorMessage } from "@/lib/auth/messages";
import { AuthHeading } from "./auth-card";
import { Field, FormAlert, inputClass, SubmitButton, type SubmitState } from "./fields";

/** Asks for a reset link. The answer is the same whether or not the email has an account. */
export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<SubmitState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setState("loading");
    const { error: err } = await authClient.requestPasswordReset({
      email: email.trim(),
      redirectTo: "/reset-password",
    });
    setState("idle");
    // Only rate limits and outages surface here; "no such account" never does.
    if (err && err.status !== 400) return setError(authErrorMessage(err));
    setSentTo(email.trim());
  }

  if (sentTo) {
    return (
      <div>
        <AuthHeading title="Check your inbox">
          If there&apos;s an account for <strong className="font-medium text-fg">{sentTo}</strong>, we&apos;ve sent a
          link to choose a new password. It works for 1 hour.
        </AuthHeading>
        <p className="text-base text-muted">
          Nothing after a few minutes? Check spam, or{" "}
          <button
            type="button"
            onClick={() => setSentTo(null)}
            className="font-medium text-fg underline decoration-line-strong underline-offset-[6px] hover:decoration-accent"
          >
            try another email
          </button>
          .
        </p>
      </div>
    );
  }

  return (
    <div>
      <AuthHeading title="Reset your password">
        Enter your email and we&apos;ll send you a link to choose a new one.
      </AuthHeading>
      {error && (
        <div className="mb-6">
          <FormAlert>{error}</FormAlert>
        </div>
      )}
      <form method="post" onSubmit={onSubmit} className="space-y-5">
        <Field label="Email" htmlFor="forgot-email">
          <input
            id="forgot-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </Field>
        <SubmitButton state={state}>Send reset link</SubmitButton>
      </form>
      <p className="mt-10 border-t border-line pt-6 text-base text-muted">
        Remembered it?{" "}
        <TextLink href="/login" className="text-fg">
          Sign in
        </TextLink>
      </p>
    </div>
  );
}
