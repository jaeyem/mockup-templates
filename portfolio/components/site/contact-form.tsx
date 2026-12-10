"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useId, useRef, useState, useTransition, type ComponentProps, type ReactNode } from "react";
import { useForm, type FieldError } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { submitInquiry } from "@/lib/actions/contact";
import { duration, easeOut, spring } from "@/lib/motion";
import { budgetRanges, businessTypes, timelines } from "@/lib/site";
import { cn } from "@/lib/utils";
import { inquirySchema, type InquiryInput } from "@/lib/validation";

type FormInput = z.input<typeof inquirySchema>;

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
  const reduce = useReducedMotion();
  const [pending, startTransition] = useTransition();
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<{ name: string; email: string } | null>(null);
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

  const onSubmit = (values: InquiryInput) => {
    setServerMessage(null);
    startTransition(async () => {
      const result = await submitInquiry(values);
      if (result.ok) {
        setSentTo({ name: values.name.split(" ")[0] || values.name, email: values.email });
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
        <motion.div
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
        </motion.div>
      ) : (
        <motion.form
          key="form"
          {...fade}
          transition={{ duration: duration.base, ease: easeOut }}
          noValidate
          onSubmit={handleSubmit(onSubmit, onInvalid)}
          className="space-y-6"
          aria-describedby={serverMessage ? "form-error" : undefined}
        >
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
              <motion.span animate={{ rotate: showDetails ? 180 : 0 }} transition={reduce ? { duration: 0 } : spring}>
                <ChevronDown aria-hidden strokeWidth={2} className="size-5 text-muted" />
              </motion.span>
            </button>
            <div id={detailsId} hidden={!showDetails}>
              <motion.div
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
              </motion.div>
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
        </motion.form>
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
          <motion.p
            id={errorId}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: duration.fast }}
            className="mt-1.5 text-sm font-medium text-danger"
          >
            {error.message}
          </motion.p>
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
    <motion.svg
      viewBox="0 0 48 48"
      className="size-14"
      aria-hidden
      initial={reduce ? false : { scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 20 }}
    >
      <circle cx="24" cy="24" r="24" className="fill-success" />
      <motion.path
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
    </motion.svg>
  );
}
