"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import Link from "next/link";
import { useEffect, useId, useRef, useState, useTransition, type ComponentProps, type ReactNode } from "react";
import { useForm, type FieldError } from "react-hook-form";
import type { z } from "zod";
import { usePrefersReducedMotion } from "@/components/motion/use-prefers-reduced-motion";
import { Button, ButtonLink } from "@/components/ui/button";
import { submitInquiry } from "@/lib/actions/contact";
import { authClient } from "@/lib/auth/client";
import { useUnsavedChanges } from "@/lib/hooks/use-unsaved-changes";
import { SIGNUP_PREFILL_KEY } from "@/lib/signup-prefill";
import { duration, easeOut, spring } from "@/lib/motion";
import { budgetRanges, businessTypes, timelines } from "@/lib/site";
import { cn } from "@/lib/utils";
import { inquirySchema, type InquiryInput } from "@/lib/validation";

type FormInput = z.input<typeof inquirySchema>;

/** localStorage: what's typed so far, so a closed tab or a slip of the back button doesn't lose it. */
const DRAFT_KEY = "sv-contact-draft";
const draftFields = [
  "name",
  "email",
  "message",
  "businessName",
  "phone",
  "businessType",
  "budgetRange",
  "timeline",
] as const;
type Draft = Partial<Record<(typeof draftFields)[number], string>>;
const detailFields = ["businessName", "phone", "businessType", "budgetRange", "timeline"] as const;
const MESSAGE_MAX = 4000;

function readDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
}

const inputClass =
  "w-full rounded-field border border-line-strong bg-surface px-4 py-3.5 text-base text-fg placeholder:text-muted " +
  "transition-colors duration-150 hover:border-muted focus-visible:border-accent " +
  "aria-[invalid=true]:border-danger";

export type ContactPrefill = {
  template?: { id: number; slug: string; name: string };
  packageId?: number;
};

/**
 * The project form. Only name, email and a short message are required; everything else sits
 * behind "Add details". Arriving from "Use this template" or a pricing card fills those in.
 */
export function ContactForm({
  packages,
  prefill = {},
}: {
  packages: { id: number; name: string }[];
  prefill?: ContactPrefill;
}) {
  // Hydration-safe: the form's first render must match the server's.
  const reduce = usePrefersReducedMotion();
  const [pending, startTransition] = useTransition();
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<{ name: string; fullName: string; email: string } | null>(null);
  const [draftRestored, setDraftRestored] = useState(false);
  const [hasContent, setHasContent] = useState(false);
  const [messageLength, setMessageLength] = useState(0);
  const { data: auth } = authClient.useSession();
  const signedInUser = auth?.user ?? null;
  const [showDetails, setShowDetails] = useState(Boolean(prefill.packageId));
  const successHeading = useRef<HTMLHeadingElement>(null);
  const detailsId = useId();
  const { template } = prefill;

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    setFocus,
    getValues,
    subscribe,
    reset,
    formState: { errors },
  } = useForm<FormInput, unknown, InquiryInput>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      name: "",
      email: "",
      message: template ? `I'd like to use the ${template.name} template.` : "",
      businessName: "",
      phone: "",
      businessType: "",
      packageId: prefill.packageId ?? null,
      templateId: template?.id ?? null,
      budgetRange: "",
      timeline: "",
      website: "",
      startedAt: 0,
    },
    // Focus is handled in onInvalid so it follows on-screen order.
    shouldFocusError: false,
  });

  const fieldOrder: (keyof FormInput)[] = ["name", "email", "message", "businessName", "phone"];
  const onInvalid = (errs: Partial<Record<keyof FormInput, unknown>>) => {
    const first = fieldOrder.find((k) => errs[k]);
    if (first === "businessName" || first === "phone") setShowDetails(true);
    if (first) setTimeout(() => setFocus(first), 0);
  };

  // Record when the form became usable; the server drops submissions made faster than a person could type.
  useEffect(() => {
    setValue("startedAt", Date.now());
  }, [setValue]);

  useEffect(() => {
    if (sentTo) successHeading.current?.focus();
  }, [sentTo]);

  // Bring back an unsent draft once, after hydration (localStorage isn't readable on the server).
  useEffect(() => {
    const draft = readDraft();
    if (!draft) return;
    for (const key of draftFields) {
      // A template or package picked on the way here wins over an older draft's message.
      if (key === "message" && template) continue;
      if (draft[key]) setValue(key, draft[key], { shouldDirty: true });
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing from localStorage after hydration
    setDraftRestored(true);
    if (detailFields.some((k) => draft[k])) setShowDetails(true);
    setHasContent(true);
    setMessageLength(getValues("message")?.length ?? 0);
  }, [setValue, getValues, template]);

  // Save as they type (debounced), and keep the counter and leave warning up to date.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = subscribe({
      formState: { values: true },
      callback: ({ values }) => {
        const draft: Draft = {};
        for (const key of draftFields) {
          const v = values[key];
          if (typeof v === "string" && v.trim()) draft[key] = v;
        }
        const any = Object.keys(draft).length > 0;
        setHasContent(any);
        setMessageLength(values.message?.length ?? 0);
        clearTimeout(timer);
        timer = setTimeout(() => {
          try {
            if (any) localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
            else localStorage.removeItem(DRAFT_KEY);
          } catch {}
        }, 400);
      },
    });
    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [subscribe]);

  // Signed in: fill in the name and email from the account, unless something's already typed.
  useEffect(() => {
    if (!signedInUser) return;
    if (!getValues("name")) setValue("name", signedInUser.name);
    if (!getValues("email")) setValue("email", signedInUser.email);
  }, [signedInUser, getValues, setValue]);

  useUnsavedChanges(
    hasContent && !sentTo && !pending,
    "Your message isn't sent yet. Leave anyway? We'll keep a draft.",
  );

  const clearDraft = () => {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {}
    reset();
    setValue("startedAt", Date.now());
    if (signedInUser) {
      setValue("name", signedInUser.name);
      setValue("email", signedInUser.email);
    }
    setDraftRestored(false);
    setHasContent(false);
    setMessageLength(0);
  };

  const onSubmit = (values: InquiryInput) => {
    setServerMessage(null);
    startTransition(async () => {
      const result = await submitInquiry(values);
      if (result.ok) {
        try {
          localStorage.removeItem(DRAFT_KEY);
        } catch {}
        setSentTo({ name: values.name.split(" ")[0] || values.name, fullName: values.name, email: values.email });
        return;
      }
      setServerMessage(result.message);
      const fieldErrors = result.fieldErrors ?? {};
      for (const [field, message] of Object.entries(fieldErrors)) setError(field as keyof FormInput, { message });
      onInvalid(fieldErrors);
    });
  };

  const fade = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -16 } };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {sentTo ? (
        <m.div
          key="sent"
          {...fade}
          transition={{ duration: duration.base, ease: easeOut }}
          className="rounded-card border border-line bg-surface p-8 md:p-10"
        >
          <SuccessMark reduce={Boolean(reduce)} />
          <h2 ref={successHeading} tabIndex={-1} className="type-heading mt-6 text-3xl focus:outline-none">
            Message sent
          </h2>
          <p className="measure mt-3 text-muted">
            Thanks, {sentTo.name}. We&apos;ll reply to <strong className="text-fg">{sentTo.email}</strong> within one
            working day. A confirmation is on its way to your inbox.
          </p>
          <div className="mt-8 border-t border-line pt-6">
            {signedInUser ? (
              <>
                <p className="measure text-base text-muted">
                  Your request is in your dashboard, where you can see its status.
                </p>
                <ButtonLink href="/dashboard" variant="secondary" className="mt-4">
                  Open your dashboard
                </ButtonLink>
              </>
            ) : (
              <>
                <p className="measure text-base text-muted">
                  Create an account with the same email to see where your request stands, and to follow the project if
                  we work together.
                </p>
                <ButtonLink
                  href="/signup"
                  variant="secondary"
                  className="mt-4"
                  onClick={() => {
                    try {
                      sessionStorage.setItem(
                        SIGNUP_PREFILL_KEY,
                        JSON.stringify({ name: sentTo.fullName, email: sentTo.email }),
                      );
                    } catch {}
                  }}
                >
                  Create an account to track your request
                </ButtonLink>
              </>
            )}
          </div>
        </m.div>
      ) : (
        <m.form
          key="form"
          {...fade}
          transition={{ duration: duration.base, ease: easeOut }}
          noValidate
          onSubmit={handleSubmit(onSubmit, onInvalid)}
          className="space-y-6"
          aria-describedby={serverMessage ? "form-error" : undefined}
        >
          {draftRestored && (
            <p
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-field border border-line bg-surface px-4 py-3 text-base"
            >
              <span>We kept what you typed last time.</span>
              <button
                type="button"
                onClick={clearDraft}
                className="text-muted underline underline-offset-4 hover:text-fg"
              >
                Start over
              </button>
            </p>
          )}
          {template && (
            <p className="rounded-field border border-line bg-surface px-4 py-3 text-base">
              Template: <strong>{template.name}</strong>.{" "}
              <Link
                href={`/templates/${template.slug}`}
                className="text-muted underline underline-offset-4 hover:text-fg"
              >
                See it again
              </Link>
            </p>
          )}

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Your name" error={errors.name}>
              {(p) => <input {...p} {...register("name")} autoComplete="name" className={inputClass} />}
            </Field>
            <Field label="Email" error={errors.email}>
              {(p) => (
                <input
                  {...p}
                  {...register("email")}
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  className={inputClass}
                />
              )}
            </Field>
          </div>

          <Field
            label="Tell us about your business"
            hint="What you do, and what you'd like customers to be able to do online. A few lines is plenty."
            error={errors.message}
          >
            {(p) => <textarea {...p} {...register("message")} rows={5} className={cn(inputClass, "resize-y")} />}
          </Field>
          <p
            className={cn(
              "-mt-4 text-right text-sm tabular-nums",
              messageLength > MESSAGE_MAX ? "font-medium text-danger" : "text-muted",
            )}
            aria-live={messageLength > MESSAGE_MAX * 0.9 ? "polite" : "off"}
          >
            {messageLength.toLocaleString("en-US")} / {MESSAGE_MAX.toLocaleString("en-US")}
            <span className="sr-only"> characters</span>
          </p>

          <div className="border-t border-line pt-2">
            <button
              type="button"
              aria-expanded={showDetails}
              aria-controls={detailsId}
              onClick={() => setShowDetails((v) => !v)}
              className="flex w-full items-center justify-between gap-4 py-3 text-left text-base"
            >
              <span>
                Add details <span className="text-muted">(optional: business, phone, package, budget)</span>
              </span>
              <m.span animate={{ rotate: showDetails ? 180 : 0 }} transition={reduce ? { duration: 0 } : spring}>
                <ChevronDown aria-hidden strokeWidth={2} className="size-5 text-muted" />
              </m.span>
            </button>
            <div id={detailsId} hidden={!showDetails}>
              <m.div
                key={String(showDetails)}
                initial={reduce ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: duration.base, ease: easeOut }}
                className="grid gap-6 pt-3 pb-2 sm:grid-cols-2"
              >
                <Field label="Business name" optional error={errors.businessName}>
                  {(p) => (
                    <input {...p} {...register("businessName")} autoComplete="organization" className={inputClass} />
                  )}
                </Field>
                <Field label="Phone" optional hint="Only if you'd like a call." error={errors.phone}>
                  {(p) => <input {...p} {...register("phone")} type="tel" autoComplete="tel" className={inputClass} />}
                </Field>
                <Field label="Type of business" optional error={errors.businessType}>
                  {(p) => (
                    <Select {...p} {...register("businessType")}>
                      <option value="">Choose one</option>
                      {businessTypes.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label="Package" optional error={errors.packageId as FieldError | undefined}>
                  {(p) => (
                    <Select
                      {...p}
                      {...register("packageId", {
                        setValueAs: (v: string) => (v === "" || v == null ? null : Number(v)),
                      })}
                    >
                      <option value="">Not sure yet</option>
                      {packages.map((pk) => (
                        <option key={pk.id} value={pk.id}>
                          {pk.name}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label="Budget (USD)" optional error={errors.budgetRange}>
                  {(p) => (
                    <Select {...p} {...register("budgetRange")}>
                      <option value="">Choose one</option>
                      {budgetRanges.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label="When would you like to start?" optional error={errors.timeline}>
                  {(p) => (
                    <Select {...p} {...register("timeline")}>
                      <option value="">Choose one</option>
                      {timelines.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </Select>
                  )}
                </Field>
              </m.div>
            </div>
          </div>

          {/* Honeypot: hidden from people and screen readers. */}
          <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Leave this empty
              <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
            </label>
          </div>

          <div aria-live="polite">
            {serverMessage && (
              <p
                id="form-error"
                role="alert"
                className="rounded-field border border-danger/50 bg-surface px-4 py-3 text-base text-danger"
              >
                {serverMessage}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button type="submit" size="lg" loading={pending}>
              {pending ? "Sending…" : "Send message"}
            </Button>
            <p className="text-sm text-muted">Free, and there&apos;s no obligation.</p>
          </div>
          <p className="text-sm text-muted">
            By sending this, you agree to our{" "}
            <Link
              href="/privacy"
              className="text-fg underline decoration-line-strong underline-offset-4 hover:decoration-accent"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </m.form>
      )}
    </AnimatePresence>
  );
}

type ControlProps = { id: string; "aria-invalid": boolean; "aria-describedby"?: string; "aria-required"?: boolean };

function Field({
  label,
  hint,
  optional,
  error,
  children,
}: {
  label: string;
  hint?: string;
  optional?: boolean;
  error?: FieldError;
  children: (props: ControlProps) => ReactNode;
}) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="block text-base font-medium">
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {hint && (
        <p id={hintId} className="mt-0.5 text-sm text-muted">
          {hint}
        </p>
      )}
      <div className="mt-2">
        {children({
          id,
          "aria-invalid": Boolean(error),
          "aria-describedby": describedBy,
          "aria-required": optional ? undefined : true,
        })}
      </div>
      <AnimatePresence initial={false}>
        {error?.message && (
          <m.p
            id={errorId}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: duration.fast }}
            className="mt-1.5 text-sm font-medium text-danger"
          >
            {error.message}
          </m.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select {...props} className={cn(inputClass, "appearance-none pr-11", className)}>
        {children}
      </select>
      <ChevronDown
        aria-hidden
        strokeWidth={2}
        className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted"
      />
    </div>
  );
}

function SuccessMark({ reduce }: { reduce: boolean }) {
  return (
    <m.svg
      viewBox="0 0 48 48"
      className="size-14"
      aria-hidden
      initial={reduce ? false : { scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 20 }}
    >
      <circle cx="24" cy="24" r="24" className="fill-success" />
      <m.path
        d="M14 25l7 7 13-15"
        fill="none"
        className="stroke-canvas"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ delay: 0.15, duration: 0.35, ease: "easeOut" }}
      />
    </m.svg>
  );
}
