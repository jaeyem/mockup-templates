"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { TextLink } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";
import { authErrorMessage } from "@/lib/auth/messages";
import { safeNext } from "@/lib/safe-next";
import { AuthHeading } from "./auth-card";
import { Field, FormAlert, inputClass, SubmitButton, type SubmitState } from "./fields";

/** The second step for accounts with two-factor on: a code from the authenticator app, or a backup code. */
export function TwoFactorForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [useBackup, setUseBackup] = useState(false);
  const [code, setCode] = useState("");
  const [trust, setTrust] = useState(false);
  const [state, setState] = useState<SubmitState>("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setState("loading");
    const clean = code.replace(/\s+/g, "");
    const { error: err } = useBackup
      ? await authClient.twoFactor.verifyBackupCode({ code: clean, trustDevice: trust })
      : await authClient.twoFactor.verifyTotp({ code: clean, trustDevice: trust });
    if (err) {
      setState("idle");
      setCode("");
      return setError(authErrorMessage(err));
    }
    setState("done");
    router.replace(next);
    router.refresh();
  }

  return (
    <div>
      <AuthHeading title="Two-step check">
        {useBackup
          ? "Enter one of the backup codes you saved when you set up two-factor. Each works once."
          : "Enter the 6-digit code from your authenticator app."}
      </AuthHeading>
      {error && (
        <div className="mb-6">
          <FormAlert>{error}</FormAlert>
        </div>
      )}
      <form method="post" onSubmit={onSubmit} className="space-y-5">
        <Field label={useBackup ? "Backup code" : "Code"} htmlFor="tf-code">
          <input
            key={useBackup ? "backup" : "totp"}
            id="tf-code"
            name="code"
            autoComplete="one-time-code"
            inputMode={useBackup ? "text" : "numeric"}
            pattern={useBackup ? undefined : "[0-9 ]{6,7}"}
            maxLength={useBackup ? 24 : 7}
            required
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className={`${inputClass} nums text-xl tracking-[0.3em]`}
          />
        </Field>
        <label className="flex cursor-pointer items-center gap-3 text-base">
          <input
            type="checkbox"
            checked={trust}
            onChange={(e) => setTrust(e.target.checked)}
            className="size-4 accent-accent"
          />
          Don&apos;t ask again on this device for 30 days
        </label>
        <SubmitButton state={state}>Verify</SubmitButton>
      </form>
      <button
        type="button"
        onClick={() => {
          setUseBackup((b) => !b);
          setCode("");
          setError(null);
        }}
        className="mt-5 text-base font-medium text-muted underline decoration-line-strong underline-offset-[6px] hover:text-fg hover:decoration-accent"
      >
        {useBackup ? "Use my authenticator app" : "Use a backup code instead"}
      </button>
      <p className="mt-10 border-t border-line pt-6 text-base text-muted">
        Lost your phone and your codes? Email us from your account&apos;s address and we&apos;ll help.{" "}
        <TextLink href="/login" className="text-fg">
          Back to sign in
        </TextLink>
      </p>
    </div>
  );
}
