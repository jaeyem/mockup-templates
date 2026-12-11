"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { authClient, lastMethod, rememberMethod, type SignInMethod } from "@/lib/auth/client";
import { authErrorMessage } from "@/lib/auth/messages";
import { cn } from "@/lib/utils";
import { GoogleIcon } from "./fields";

const noop = () => () => {};

/** The method this device last signed in with, read after hydration (null on the server). */
export function useLastMethod(): SignInMethod | null {
  return useSyncExternalStore(noop, lastMethod, () => null);
}

export function LastUsedBadge() {
  return <span className="rounded-full bg-raised px-2 py-0.5 text-xs font-medium text-muted">Last used</span>;
}

export function GoogleButton({
  next,
  label = "Continue with Google",
  last,
  onError,
}: {
  next: string;
  label?: string;
  last?: boolean;
  onError: (message: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      aria-busy={busy || undefined}
      onClick={async () => {
        setBusy(true);
        rememberMethod("google");
        const { error } = await authClient.signIn.social({
          provider: "google",
          callbackURL: next,
          newUserCallbackURL: "/dashboard?welcome=1",
          errorCallbackURL: "/login",
        });
        if (error) {
          setBusy(false);
          onError(authErrorMessage(error, "Google sign-in didn't start. Try again, or use your email."));
        }
      }}
      className={cn(
        "relative flex h-12 w-full items-center justify-center gap-3 rounded-full border border-line-strong text-base font-medium",
        "transition-[background-color,border-color,transform] duration-150 hover:border-fg hover:bg-raised active:scale-[0.98] disabled:opacity-60",
      )}
    >
      {busy ? (
        <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        <GoogleIcon className="size-5" />
      )}
      {label}
      {last && (
        <span className="absolute right-3">
          <LastUsedBadge />
        </span>
      )}
    </button>
  );
}

export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-4 text-sm text-muted" role="separator">
      <span className="h-px flex-1 bg-line" />
      or
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

/** A countdown that stops at 0. */
export function useCooldown(initialSeconds = 0): [number, (seconds: number) => void] {
  const [until, setUntil] = useState(() => (initialSeconds ? Date.now() + initialSeconds * 1000 : 0));
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (until <= Date.now()) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [until]);
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  return [
    left,
    (seconds) => {
      setNow(Date.now());
      setUntil(Date.now() + seconds * 1000);
    },
  ];
}

const COOLDOWN = 60;

/** "Resend email", then a 60-second wait before it can be used again. */
export function ResendVerification({
  email,
  callbackURL,
  startCooling = false,
}: {
  email: string;
  callbackURL: string;
  startCooling?: boolean;
}) {
  // When the first email was just sent, the button starts out cooling down.
  const [left, start] = useCooldown(startCooling ? COOLDOWN : 0);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  return (
    <div>
      <button
        type="button"
        disabled={busy || left > 0}
        onClick={async () => {
          setBusy(true);
          setNote(null);
          const { error } = await authClient.sendVerificationEmail({ email, callbackURL });
          setBusy(false);
          if (error) {
            setNote(authErrorMessage(error, "The email didn't send. Try again in a minute."));
            return;
          }
          setNote("Sent. It can take a minute to arrive; check spam too.");
          start(COOLDOWN);
        }}
        className="nums font-medium underline decoration-line-strong underline-offset-[6px] transition-colors hover:decoration-accent disabled:cursor-default disabled:text-muted disabled:no-underline"
      >
        {left > 0 ? `Resend email in ${left}s` : busy ? "Sending…" : "Resend email"}
      </button>
      {note && (
        <p role="status" className="mt-2 text-sm text-muted">
          {note}
        </p>
      )}
    </div>
  );
}
