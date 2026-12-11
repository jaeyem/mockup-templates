"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient, rememberMethod } from "@/lib/auth/client";
import { authErrorMessage } from "@/lib/auth/messages";
import { AuthHeading } from "./auth-card";
import { FormAlert, PasswordField, SubmitButton, type SubmitState } from "./fields";

/** A new password, then straight into the dashboard (via the two-factor step if it's on). */
export function ResetForm({ token, email }: { token: string; email: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [state, setState] = useState<SubmitState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setFieldError("Use at least 8 characters.");
    setFieldError(null);
    setState("loading");

    const { error: err } = await authClient.resetPassword({ newPassword: password, token });
    if (err) {
      setState("idle");
      return setError(authErrorMessage(err, "Your password couldn't be changed. Ask for a new link and try again."));
    }

    // Signed out everywhere by the reset; sign in here with the new password.
    const { data, error: signInError } = await authClient.signIn.email({ email, password, rememberMe: true });
    if (signInError) {
      router.replace("/login?reset=1");
      return;
    }
    rememberMethod("password");
    if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) {
      router.replace("/two-factor?next=/dashboard");
      return;
    }
    setState("done");
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <div>
      <AuthHeading title="Choose a new password">
        For <strong className="font-medium text-fg">{email}</strong>. You&apos;ll be signed in straight after, and
        signed out on your other devices.
      </AuthHeading>
      {error && (
        <div className="mb-6">
          <FormAlert>{error}</FormAlert>
        </div>
      )}
      <form method="post" onSubmit={onSubmit} className="space-y-5">
        {/* Lets password managers save the new password against the right account. */}
        <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
        <PasswordField
          id="reset-password"
          label="New password"
          value={password}
          onChange={(value) => {
            setPassword(value);
            setFieldError(null);
          }}
          error={fieldError}
          isNew
          context={[email.split("@")[0] ?? ""]}
          autoFocus
        />
        <SubmitButton state={state}>Save and sign in</SubmitButton>
      </form>
    </div>
  );
}
