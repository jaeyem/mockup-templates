"use client";

import { Check, Copy, Download } from "lucide-react";
import QRCode from "qrcode";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth/client";
import { authErrorMessage } from "@/lib/auth/messages";
import { Field, FormAlert, inputClass, PasswordField, SubmitButton, type SubmitState } from "./fields";

type Step =
  | { kind: "password" }
  | { kind: "scan"; uri: string; qr: string; secret: string; codes: string[] }
  | { kind: "codes"; codes: string[] };

/**
 * Turning on two-factor: confirm the password, scan the QR code with an authenticator app, enter a code to
 * prove it works, then save the backup codes.
 */
export function TwoFactorSetup({ onDone }: { onDone?: () => void }) {
  const [step, setStep] = useState<Step>({ kind: "password" });
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [state, setState] = useState<SubmitState>("idle");
  const [error, setError] = useState<string | null>(null);

  async function start(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setState("loading");
    const { data, error: err } = await authClient.twoFactor.enable({ password });
    setState("idle");
    if (err || !data || !("totpURI" in data)) {
      return setError(authErrorMessage(err, "Two-factor couldn't be started. Try again."));
    }
    const qr = await QRCode.toDataURL(data.totpURI, {
      margin: 1,
      width: 220,
      color: { dark: "#0a0a0b", light: "#ededed" },
    });
    const secret = new URL(data.totpURI).searchParams.get("secret") ?? "";
    setPassword("");
    setStep({ kind: "scan", uri: data.totpURI, qr, secret, codes: data.backupCodes });
  }

  async function verify(e: FormEvent) {
    e.preventDefault();
    if (step.kind !== "scan") return;
    setError(null);
    setState("loading");
    const { error: err } = await authClient.twoFactor.verifyTotp({ code: code.replace(/\s+/g, "") });
    setState("idle");
    if (err) return setError(authErrorMessage(err));
    // No refresh yet: the page would re-render as "already on" and hide the codes. onDone refreshes.
    setStep({ kind: "codes", codes: step.codes });
  }

  if (step.kind === "codes") return <BackupCodes codes={step.codes} onDone={onDone} />;

  if (step.kind === "scan") {
    return (
      <div className="space-y-6">
        <ol className="list-decimal space-y-2 pl-5 text-base text-muted marker:text-fg">
          <li>Open an authenticator app, like Google Authenticator, 1Password or Authy.</li>
          <li>Scan this code, or enter the key by hand.</li>
          <li>Type the 6-digit code it shows.</li>
        </ol>
        <div className="flex flex-wrap items-center gap-6">
          {/* eslint-disable-next-line @next/next/no-img-element -- a data URL made in the browser */}
          <img
            src={step.qr}
            alt="QR code for your authenticator app"
            width={176}
            height={176}
            className="rounded-field"
          />
          <div className="min-w-0">
            <p className="text-sm text-muted">Key</p>
            <p className="nums mt-1 font-mono text-base break-all">{step.secret.match(/.{1,4}/g)?.join(" ")}</p>
          </div>
        </div>
        {error && <FormAlert>{error}</FormAlert>}
        <form method="post" onSubmit={verify} className="max-w-xs space-y-4">
          <Field label="6-digit code" htmlFor="tfs-code">
            <input
              id="tfs-code"
              autoComplete="one-time-code"
              inputMode="numeric"
              maxLength={7}
              required
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className={`${inputClass} nums text-xl tracking-[0.3em]`}
            />
          </Field>
          <SubmitButton state={state}>Turn on two-factor</SubmitButton>
        </form>
      </div>
    );
  }

  return (
    <form method="post" onSubmit={start} className="max-w-sm space-y-4">
      {error && <FormAlert>{error}</FormAlert>}
      <PasswordField id="tfs-password" label="Confirm your password" value={password} onChange={setPassword} />
      <SubmitButton state={state}>Continue</SubmitButton>
    </form>
  );
}

/** Ten single-use codes for when the phone isn't around. Shown once. */
export function BackupCodes({ codes, onDone }: { codes: string[]; onDone?: () => void }) {
  const [copied, setCopied] = useState(false);
  const text = codes.join("\n");
  return (
    <div className="space-y-5">
      <FormAlert tone="success">
        Two-factor is on. Save these backup codes somewhere safe: each one signs you in once if you lose your phone.
        This is the only time they&apos;re shown.
      </FormAlert>
      <ul className="nums grid max-w-sm grid-cols-2 gap-x-6 gap-y-2 rounded-card border border-line bg-surface p-5 font-mono text-base">
        {codes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            toast.success("Backup codes copied");
          }}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-line-strong px-5 text-base font-medium hover:border-fg hover:bg-raised"
        >
          {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
          {copied ? "Copied" : "Copy codes"}
        </button>
        <a
          href={`data:text/plain;charset=utf-8,${encodeURIComponent(`StudioVertix backup codes\n\n${text}\n`)}`}
          download="studiovertix-backup-codes.txt"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-line-strong px-5 text-base font-medium hover:border-fg hover:bg-raised"
        >
          <Download aria-hidden className="size-4" />
          Download
        </a>
        {onDone && (
          <button
            type="button"
            onClick={onDone}
            className="inline-flex h-11 items-center rounded-full bg-accent px-5 text-base font-medium text-on-accent hover:bg-accent-hover"
          >
            I&apos;ve saved them
          </button>
        )}
      </div>
    </div>
  );
}
