"use client";

import { Check, Eye, EyeOff } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { passwordStrength } from "@/lib/password-strength";
import { cn } from "@/lib/utils";

export const inputClass =
  "w-full rounded-field border border-line-strong bg-surface px-4 py-3 text-base text-fg placeholder:text-muted " +
  "transition-colors duration-150 hover:border-muted focus-visible:border-accent aria-[invalid=true]:border-danger " +
  "read-only:cursor-default read-only:border-line read-only:text-muted";

/** A label, the control, then a hint or the error. The error replaces the hint and is announced. */
export function Field({
  label,
  htmlFor,
  error,
  hint,
  aside,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string | null;
  hint?: ReactNode;
  /** Something on the label's line, like "Forgot your password?". */
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="text-base font-medium">
          {label}
        </label>
        {aside}
      </div>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="mt-2 text-sm text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="mt-2 text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function describedBy(id: string, error?: string | null, hint?: unknown) {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined;
}

/** Password input with a show/hide toggle, and an optional strength meter for new passwords. */
export function PasswordField({
  id,
  label = "Password",
  value,
  onChange,
  error,
  isNew = false,
  context = [],
  aside,
  autoFocus,
}: {
  id: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  /** New password: strength meter and autocomplete="new-password". */
  isNew?: boolean;
  /** The person's name and email, which make a password weak. */
  context?: string[];
  aside?: ReactNode;
  autoFocus?: boolean;
}) {
  const [shown, setShown] = useState(false);
  const strength = isNew && value ? passwordStrength(value, context) : null;
  const hint = isNew ? (strength ? `${strength.label}. ${strength.hint}` : "At least 8 characters.") : undefined;

  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} aside={aside}>
      <div className="relative">
        <input
          id={id}
          name={isNew ? "new-password" : "password"}
          type={shown ? "text" : "password"}
          autoComplete={isNew ? "new-password" : "current-password"}
          required
          minLength={isNew ? 8 : undefined}
          maxLength={128}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          autoFocus={autoFocus}
          className={cn(inputClass, "pr-13")}
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? "Hide password" : "Show password"}
          aria-pressed={shown}
          aria-controls={id}
          className="absolute inset-y-1 right-1 grid w-11 place-items-center rounded-field text-muted transition-colors hover:text-fg"
        >
          {shown ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
        </button>
      </div>
      {isNew && (
        <div aria-hidden className="mt-2.5 grid grid-cols-4 gap-1.5">
          {[1, 2, 3, 4].map((step) => (
            <span key={step} className="h-1 overflow-hidden rounded-full bg-line">
              <m.span
                className={cn(
                  "block h-full origin-left rounded-full",
                  (strength?.score ?? 0) >= 3 ? "bg-success" : (strength?.score ?? 0) === 2 ? "bg-fg" : "bg-danger",
                )}
                initial={false}
                animate={{ scaleX: (strength?.score ?? 0) >= step ? 1 : 0 }}
                transition={{ duration: 0.25 }}
              />
            </span>
          ))}
        </div>
      )}
    </Field>
  );
}

export type SubmitState = "idle" | "loading" | "done";

/** The main button: its label, a spinner while working, then a check when it worked. */
export function SubmitButton({
  state,
  children,
  className,
  ...props
}: { state: SubmitState; children: ReactNode } & Omit<ComponentProps<"button">, "children">) {
  return (
    <button
      type="submit"
      {...props}
      disabled={state !== "idle" || props.disabled}
      aria-busy={state === "loading" || undefined}
      className={cn(
        "relative inline-flex h-12 w-full items-center justify-center overflow-hidden rounded-full bg-accent px-6 text-base font-medium text-on-accent",
        "transition-[background-color,transform] duration-150 hover:bg-accent-hover active:scale-[0.98] disabled:cursor-default",
        state === "done" && "bg-success hover:bg-success",
        className,
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <m.span
          key={state}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          className="inline-flex items-center gap-2"
        >
          {state === "loading" ? (
            <>
              <span
                aria-hidden
                className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
              />
              <span className="sr-only">Working…</span>
            </>
          ) : state === "done" ? (
            <>
              <Check aria-hidden strokeWidth={2.5} className="size-5" />
              <span className="sr-only">Done</span>
            </>
          ) : (
            children
          )}
        </m.span>
      </AnimatePresence>
    </button>
  );
}

/** A message above the form: what went wrong and what to do, or a confirmation. */
export function FormAlert({ tone = "error", children }: { tone?: "error" | "info" | "success"; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-field border-l-4 bg-surface px-4 py-3 text-base",
        tone === "error" && "border-danger",
        tone === "info" && "border-line-strong",
        tone === "success" && "border-success",
      )}
    >
      {children}
    </div>
  );
}

export function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={className}>
      <path
        fill="#FFC107"
        d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"
      />
    </svg>
  );
}

export function useFieldId(name: string) {
  return `${useId()}-${name}`;
}
