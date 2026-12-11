"use client";

import { Download } from "lucide-react";
import { Dialog } from "radix-ui";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Field, FormAlert, inputClass, PasswordField } from "@/components/auth/fields";
import { Panel } from "@/components/dashboard/ui";
import { Button, buttonClasses } from "@/components/ui/button";
import { authClient } from "@/lib/auth/client";
import { authErrorMessage } from "@/lib/auth/messages";
import { cn } from "@/lib/utils";

const phrase = "delete my account";

export function DangerZone({ hasPassword, email }: { hasPassword: boolean; email: string }) {
  return (
    <div className="space-y-5">
      <Panel title="Download my data">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-[52ch] text-base text-muted">
            One JSON file with your profile, projects, messages, file list, requests, invoices and settings.
          </p>
          {/* A plain link: the route sends the file as a download. */}
          <a href="/dashboard/settings/export" download className={buttonClasses({ variant: "secondary" })}>
            <Download aria-hidden className="size-4" />
            Download my data
          </a>
        </div>
      </Panel>

      <section aria-labelledby="delete-title" className="rounded-card border border-danger/40 bg-surface p-5">
        <h3 id="delete-title" className="text-base font-semibold">
          Delete account
        </h3>
        <p className="mt-2 max-w-[60ch] text-base text-muted">
          This permanently deletes your profile, projects, messages, files and saved templates, and signs you out
          everywhere. Invoices are kept for seven years because tax law requires it, without a link to an account.
        </p>
        <DeleteDialog hasPassword={hasPassword} email={email} />
      </section>
    </div>
  );
}

function DeleteDialog({ hasPassword, email }: { hasPassword: boolean; email: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const ready = typed.trim().toLowerCase() === phrase && (!hasPassword || password.length > 0);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setError(null);
    const { error: err } = await authClient.deleteUser(hasPassword ? { password } : {});
    if (err) {
      setBusy(false);
      if (err.code === "INVALID_PASSWORD") return setError("That password isn't right.");
      if (err.code === "SESSION_EXPIRED")
        return setError("For your safety, sign out and back in, then delete your account.");
      return setError(authErrorMessage(err, "Your account couldn't be deleted. Try again, or email us."));
    }
    router.replace("/?account=deleted");
    router.refresh();
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setTyped("");
          setPassword("");
          setError(null);
        }
      }}
    >
      <Dialog.Trigger
        className={cn(
          buttonClasses({ variant: "secondary" }),
          "mt-5 border-danger/60 text-danger hover:border-danger hover:bg-danger/10",
        )}
      >
        Delete my account
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="bg-bg/80 fixed inset-0 z-50 backdrop-blur-sm" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-card border border-line bg-surface p-6 shadow-2xl">
          <Dialog.Title className="type-heading text-2xl">Delete your account?</Dialog.Title>
          <Dialog.Description className="mt-2 text-base text-muted">
            Everything tied to {email} goes, apart from invoices we must keep. This can&apos;t be undone.
          </Dialog.Description>
          <form onSubmit={onSubmit} method="post" noValidate className="mt-6 space-y-5">
            {error && <FormAlert>{error}</FormAlert>}
            <Field label={`Type "${phrase}" to confirm`} htmlFor="delete-confirm">
              <input
                id="delete-confirm"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                className={inputClass}
              />
            </Field>
            {hasPassword && <PasswordField id="delete-password" value={password} onChange={setPassword} />}
            <div className="flex flex-wrap justify-end gap-3">
              <Dialog.Close className={buttonClasses({ variant: "secondary" })}>Keep my account</Dialog.Close>
              <Button type="submit" disabled={!ready} loading={busy} className="bg-danger text-fg hover:bg-danger/85">
                Delete account
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
