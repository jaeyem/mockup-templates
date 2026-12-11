"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { acceptInvite } from "@/lib/actions/invite";
import { rememberMethod } from "@/lib/auth/client";
import { AuthHeading } from "./auth-card";
import { Field, FormAlert, inputClass, PasswordField, SubmitButton } from "./fields";

/** "Set your password" from an invite: name and email already filled in. */
export function InviteForm({ token, name: initialName, email }: { token: string; name: string; email: string }) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [password, setPassword] = useState("");
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<{ message: string; field?: "name" | "password" } | null>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await acceptInvite({ token, name, password });
      if (!result.ok) return setError(result);
      rememberMethod("password");
      setDone(true);
      router.replace("/dashboard?welcome=1");
      router.refresh();
    });
  }

  const formError = error && !error.field ? error.message : null;

  return (
    <div>
      <AuthHeading title="Set your password">
        Your project dashboard is ready. Choose a password to open it.
      </AuthHeading>
      {formError && (
        <div className="mb-6">
          <FormAlert>{formError}</FormAlert>
        </div>
      )}
      <form method="post" onSubmit={onSubmit} className="space-y-5">
        <Field label="Your name" htmlFor="invite-name" error={error?.field === "name" ? error.message : null}>
          <input
            id="invite-name"
            name="name"
            autoComplete="name"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Email" htmlFor="invite-email" hint="This is where we'll send updates.">
          <input
            id="invite-email"
            name="email"
            type="email"
            autoComplete="username"
            value={email}
            readOnly
            className={inputClass}
          />
        </Field>
        <PasswordField
          id="invite-password"
          value={password}
          onChange={setPassword}
          error={error?.field === "password" ? error.message : null}
          isNew
          context={[name, email.split("@")[0] ?? ""]}
          autoFocus
        />
        <SubmitButton state={done ? "done" : pending ? "loading" : "idle"}>Open my dashboard</SubmitButton>
      </form>
    </div>
  );
}
