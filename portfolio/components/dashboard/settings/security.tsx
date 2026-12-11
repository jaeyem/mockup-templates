"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Field,
  FormAlert,
  GoogleIcon,
  inputClass,
  PasswordField,
  SubmitButton,
  type SubmitState,
} from "@/components/auth/fields";
import { BackupCodes, TwoFactorSetup } from "@/components/auth/two-factor-setup";
import { Pill } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { setFirstPassword } from "@/lib/actions/workspace";
import { authClient } from "@/lib/auth/client";
import { authErrorMessage } from "@/lib/auth/messages";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Changing the email sends a confirmation link to the new address; nothing changes until it's clicked. */
export function EmailForm({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<SubmitState>("idle");
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next = value.trim().toLowerCase();
    if (!emailPattern.test(next)) return setError("Enter an email address like name@business.com.");
    if (next === email.toLowerCase()) return setError("That's the address you already use.");
    setError(null);
    setState("loading");
    const { error: err } = await authClient.changeEmail({
      newEmail: next,
      callbackURL: "/dashboard/settings?email=changed",
    });
    if (err) {
      setState("idle");
      return setError(authErrorMessage(err, "That address couldn't be used. Try another."));
    }
    setState("done");
    setSentTo(next);
    setValue("");
    setOpen(false);
    setState("idle");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-base">
          <span className="font-medium">{email}</span>
          <span className="ml-2 align-middle">
            <Pill tone="success">Verified</Pill>
          </span>
        </p>
        {!open && (
          <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
            Change email
          </Button>
        )}
      </div>
      {sentTo && (
        <FormAlert tone="success">
          We sent a link to <strong className="font-medium">{sentTo}</strong>. Your email changes when you open it.
        </FormAlert>
      )}
      {open && (
        <form onSubmit={onSubmit} method="post" noValidate className="space-y-4">
          <Field label="New email address" htmlFor="new-email" error={error}>
            <input
              id="new-email"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              autoFocus
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setError(null);
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "new-email-error" : undefined}
              className={inputClass}
            />
          </Field>
          <div className="flex flex-wrap items-center gap-3">
            <SubmitButton state={state} className="w-auto">
              Send confirmation link
            </SubmitButton>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

/** Change the password, or add one to an account made with Google. */
export function PasswordForm({ hasPassword, context }: { hasPassword: boolean; context: string[] }) {
  const router = useRouter();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [signOutOthers, setSignOutOthers] = useState(true);
  const [errors, setErrors] = useState<{ current?: string; next?: string; form?: string }>({});
  const [state, setState] = useState<SubmitState>("idle");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found: typeof errors = {};
    if (hasPassword && !current) found.current = "Enter your current password.";
    if (next.length < 8) found.next = "Use at least 8 characters.";
    else if (next === current) found.next = "Choose a password you haven't used here.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setState("loading");
    if (hasPassword) {
      const { error } = await authClient.changePassword({
        currentPassword: current,
        newPassword: next,
        revokeOtherSessions: signOutOthers,
      });
      if (error) {
        setState("idle");
        const wrong = error.code === "INVALID_PASSWORD";
        return setErrors(wrong ? { current: "That isn't your current password." } : { form: authErrorMessage(error) });
      }
    } else {
      const result = await setFirstPassword(next);
      if (!result.ok) {
        setState("idle");
        return setErrors({ form: result.message });
      }
    }
    setState("done");
    toast.success(hasPassword ? "Password changed" : "Password added", {
      description: hasPassword && signOutOthers ? "Your other devices were signed out." : undefined,
    });
    setCurrent("");
    setNext("");
    setTimeout(() => setState("idle"), 1200);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} method="post" noValidate className="space-y-5">
      {!hasPassword && (
        <p className="text-base text-muted">
          You sign in with Google or an email link. Add a password to sign in with your email too, and to turn on
          two-factor authentication.
        </p>
      )}
      {errors.form && <FormAlert>{errors.form}</FormAlert>}
      {/* Lets password managers save the new password against the right account. */}
      <input type="email" name="username" autoComplete="username" value={context[1] ?? ""} readOnly hidden />
      {hasPassword && (
        <PasswordField
          id="current-password"
          label="Current password"
          value={current}
          onChange={(v) => {
            setCurrent(v);
            setErrors((e) => ({ ...e, current: undefined }));
          }}
          error={errors.current}
        />
      )}
      <PasswordField
        id="new-password"
        label="New password"
        isNew
        context={context}
        value={next}
        onChange={(v) => {
          setNext(v);
          setErrors((e) => ({ ...e, next: undefined }));
        }}
        error={errors.next}
      />
      {hasPassword && (
        <label className="flex items-center gap-3 text-base">
          <input
            type="checkbox"
            checked={signOutOthers}
            onChange={(e) => setSignOutOthers(e.target.checked)}
            className="size-5 accent-[var(--color-accent)]"
          />
          Sign out of my other devices
        </label>
      )}
      <SubmitButton state={state} className="w-auto">
        {hasPassword ? "Change password" : "Add password"}
      </SubmitButton>
    </form>
  );
}

export function GoogleConnection({
  accountId,
  canUnlink,
  available,
}: {
  /** The linked Google account's id, or null when Google isn't connected. */
  accountId: string | null;
  canUnlink: boolean;
  available: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const connected = accountId !== null;

  async function link() {
    setBusy(true);
    setError(null);
    const { error: err } = await authClient.linkSocial({
      provider: "google",
      callbackURL: "/dashboard/settings#google",
      errorCallbackURL: "/dashboard/settings?google=failed#google",
    });
    if (err) {
      setBusy(false);
      setError(authErrorMessage(err, "Google couldn't be connected. Try again."));
    }
  }

  async function unlink() {
    setBusy(true);
    setError(null);
    if (!accountId) return;
    const { error: err } = await authClient.unlinkAccount({ accountId });
    setBusy(false);
    if (err?.code === "SESSION_EXPIRED")
      return setError("For your safety, sign out and back in, then disconnect Google.");
    if (err) return setError(authErrorMessage(err, "Google couldn't be disconnected. Try again."));
    toast.success("Google disconnected", { description: "Sign in with your email and password from now on." });
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {error && <FormAlert>{error}</FormAlert>}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <GoogleIcon className="size-6" />
          <p className="text-base">
            {connected ? "Connected. You can sign in with Google." : "Sign in with your Google account."}
          </p>
        </div>
        {connected ? (
          <Button type="button" variant="secondary" loading={busy} disabled={!canUnlink} onClick={unlink}>
            Disconnect
          </Button>
        ) : (
          <Button type="button" variant="secondary" loading={busy} disabled={!available} onClick={link}>
            Connect Google
          </Button>
        )}
      </div>
      {connected && !canUnlink && (
        <p className="text-sm text-muted">Add a password first, so you can still sign in after disconnecting Google.</p>
      )}
    </div>
  );
}

export function TwoFactorSettings({ enabled, hasPassword }: { enabled: boolean; hasPassword: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<"idle" | "setup" | "disable" | "codes">("idle");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<SubmitState>("idle");
  const [codes, setCodes] = useState<string[] | null>(null);

  async function confirm(e: FormEvent) {
    e.preventDefault();
    if (!password) return setError("Enter your password.");
    setError(null);
    setState("loading");
    if (mode === "disable") {
      const { error: err } = await authClient.twoFactor.disable({ password });
      setState("idle");
      if (err) return setError(err.code === "INVALID_PASSWORD" ? "That password isn't right." : authErrorMessage(err));
      toast.success("Two-factor turned off");
      setMode("idle");
      setPassword("");
      router.refresh();
    } else {
      const { data, error: err } = await authClient.twoFactor.generateBackupCodes({ password });
      setState("idle");
      if (err || !data)
        return setError(err?.code === "INVALID_PASSWORD" ? "That password isn't right." : authErrorMessage(err));
      setCodes(data.backupCodes);
      setPassword("");
    }
  }

  if (!hasPassword) {
    return (
      <p className="text-base text-muted">
        Two-factor protects your password, so add a password first. Google sign-in uses the security on your Google
        account.
      </p>
    );
  }

  if (mode === "setup") {
    return (
      <TwoFactorSetup
        onDone={() => {
          setMode("idle");
          router.refresh();
        }}
      />
    );
  }

  if (codes) {
    return (
      <BackupCodes
        codes={codes}
        onDone={() => {
          setCodes(null);
          setMode("idle");
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-[48ch] text-base">
          {enabled ? (
            <>
              <Pill tone="success">On</Pill>
              <span className="ml-2">
                You enter a code from your authenticator app when you sign in with your password.
              </span>
            </>
          ) : (
            "Ask for a code from an authenticator app when you sign in with your password."
          )}
        </p>
        {mode === "idle" &&
          (enabled ? (
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" onClick={() => setMode("codes")}>
                New backup codes
              </Button>
              <Button type="button" variant="secondary" onClick={() => setMode("disable")}>
                Turn off
              </Button>
            </div>
          ) : (
            <Button type="button" onClick={() => setMode("setup")}>
              Turn on
            </Button>
          ))}
      </div>
      {(mode === "disable" || mode === "codes") && (
        <form onSubmit={confirm} method="post" noValidate className="space-y-4 border-t border-line pt-4">
          <p className="text-base text-muted">
            {mode === "disable"
              ? "Confirm your password to turn two-factor off."
              : "Confirm your password. Your old backup codes stop working."}
          </p>
          <PasswordField id="two-factor-password" value={password} onChange={setPassword} error={error} autoFocus />
          <div className="flex flex-wrap items-center gap-3">
            <SubmitButton state={state} className="w-auto">
              {mode === "disable" ? "Turn off two-factor" : "Show new codes"}
            </SubmitButton>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setMode("idle");
                setError(null);
                setPassword("");
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
