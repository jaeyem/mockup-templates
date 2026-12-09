"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState, useTransition, type ReactNode } from "react";
import { useForm, type FieldError } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { submitInquiry } from "@/lib/actions/contact";
import Link from "next/link";
import { budgetRanges, businessTypes, needsOptions, timelines } from "@/lib/site";
import { inquirySchema, type InquiryInput } from "@/lib/validation";

type FormInput = z.input<typeof inquirySchema>;

const inputClass =
  "w-full rounded-control border-2 border-steel bg-paper px-3.5 py-3 text-base text-ink placeholder:text-slate/70 transition-colors hover:border-slate focus-visible:border-ink aria-[invalid=true]:border-danger";

const DESIGN_NEED = "One of your ready-made designs" satisfies (typeof needsOptions)[number];

/** `template` comes from "Use this design" on a template page: that design is pre-selected and named in the message. */
export function ContactForm({ template }: { template?: { slug: string; name: string } }) {
  const reduce = useReducedMotion();
  const [pending, startTransition] = useTransition();
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<{ name: string; email: string } | null>(null);
  const successHeading = useRef<HTMLHeadingElement>(null);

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
      businessName: "",
      email: "",
      phone: "",
      needs: template ? [DESIGN_NEED] : [],
      message: template ? `I'd like to use ${template.name}.` : "",
      website: "",
      startedAt: 0,
    },
    // Focus is handled in onInvalid so it follows on-screen order.
    shouldFocusError: false,
  });

  const fieldOrder: (keyof FormInput)[] = [
    "name",
    "businessName",
    "email",
    "phone",
    "businessType",
    "needs",
    "budgetRange",
    "timeline",
    "message",
  ];
  const onInvalid = (errs: Partial<Record<keyof FormInput, unknown>>) => {
    const first = fieldOrder.find((k) => errs[k]);
    if (first) setFocus(first);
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
      for (const [field, message] of Object.entries(fieldErrors)) {
        setError(field as keyof FormInput, { message });
      }
      onInvalid(fieldErrors);
    });
  };

  const fade = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -12 } };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {sentTo ? (
        <motion.div
          key="sent"
          {...fade}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-screen border-2 border-awning bg-paper p-8 md:p-10"
        >
          <SuccessMark reduce={Boolean(reduce)} />
          <h2 ref={successHeading} tabIndex={-1} className="type-display mt-5 text-4xl focus:outline-none">
            Message sent
          </h2>
          <p className="measure mt-3">
            Thanks, {sentTo.name}. We&apos;ll reply to <strong>{sentTo.email}</strong>, usually within one business day.
            A confirmation is on its way to your inbox.
          </p>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          {...fade}
          transition={{ duration: 0.25 }}
          noValidate
          onSubmit={handleSubmit(onSubmit, onInvalid)}
          className="space-y-7"
          aria-describedby={serverMessage ? "form-error" : undefined}
        >
          {template && (
            <p className="rounded-control border-l-4 border-signal bg-concrete px-4 py-3 text-base">
              Design: <strong>{template.name}</strong>.{" "}
              <Link href={`/templates/${template.slug}`} className="font-semibold underline underline-offset-4">
                See it again
              </Link>
            </p>
          )}
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Your name" error={errors.name}>
              {(p) => <input {...p} {...register("name")} autoComplete="name" className={inputClass} />}
            </Field>
            <Field label="Business name" error={errors.businessName}>
              {(p) => <input {...p} {...register("businessName")} autoComplete="organization" className={inputClass} />}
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
            <Field label="Phone" optional hint="Only if you'd like a call." error={errors.phone}>
              {(p) => <input {...p} {...register("phone")} type="tel" autoComplete="tel" className={inputClass} />}
            </Field>
          </div>

          <Field label="Type of business" error={errors.businessType}>
            {(p) => (
              <select
                {...p}
                {...register("businessType")}
                defaultValue=""
                className={`${inputClass} bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 20 20%22><path d=%22M5 8l5 5 5-5%22 fill=%22none%22 stroke=%22%2314213d%22 stroke-width=%222%22/></svg>')] appearance-none bg-[length:1.25rem] bg-[right_0.75rem_center] bg-no-repeat pr-10`}
              >
                <option value="" disabled>
                  Choose one
                </option>
                {businessTypes.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            )}
          </Field>

          <ChoiceGroup
            legend="What do you need?"
            hint="Tick all that apply."
            error={errors.needs as FieldError | undefined}
          >
            {needsOptions.map((n) => (
              <Choice key={n} type="checkbox" value={n} {...register("needs")}>
                {n}
              </Choice>
            ))}
          </ChoiceGroup>

          <ChoiceGroup legend="Budget" error={errors.budgetRange}>
            {budgetRanges.map((b) => (
              <Choice key={b} type="radio" value={b} {...register("budgetRange")}>
                {b}
              </Choice>
            ))}
          </ChoiceGroup>

          <ChoiceGroup legend="When would you like to start?" error={errors.timeline}>
            {timelines.map((t) => (
              <Choice key={t} type="radio" value={t} {...register("timeline")}>
                {t}
              </Choice>
            ))}
          </ChoiceGroup>

          <Field
            label="Tell us about your business"
            hint="What you sell, who your customers are, and what you'd like them to be able to do online."
            error={errors.message}
          >
            {(p) => <textarea {...p} {...register("message")} rows={6} className={`${inputClass} resize-y`} />}
          </Field>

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
                className="rounded-control border-l-4 border-danger bg-paper px-4 py-3 text-base text-danger"
              >
                {serverMessage}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button type="submit" size="lg" disabled={pending} aria-disabled={pending}>
              {pending && <Spinner />}
              {pending ? "Sending…" : "Send message"}
            </Button>
            <p className="text-sm text-slate">Free, and there&apos;s no obligation.</p>
          </div>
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
      <label htmlFor={id} className="block text-base font-semibold">
        {label}
        {optional && <span className="font-normal text-slate"> (optional)</span>}
      </label>
      {hint && (
        <p id={hintId} className="mt-0.5 text-sm text-slate">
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
      <FieldMessage id={errorId} error={error} />
    </div>
  );
}

function FieldMessage({ id, error }: { id?: string; error?: FieldError }) {
  return (
    <AnimatePresence initial={false}>
      {error?.message && (
        <motion.p
          id={id}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="mt-1.5 text-sm font-semibold text-danger"
        >
          {error.message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

function ChoiceGroup({
  legend,
  hint,
  error,
  children,
}: {
  legend: string;
  hint?: string;
  error?: FieldError;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <fieldset
      aria-describedby={[hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined}
      aria-invalid={Boolean(error)}
    >
      <legend className="text-base font-semibold">{legend}</legend>
      {hint && (
        <p id={`${id}-hint`} className="mt-0.5 text-sm text-slate">
          {hint}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
      <FieldMessage id={`${id}-error`} error={error} />
    </fieldset>
  );
}

function Choice({
  type,
  children,
  ...input
}: { type: "checkbox" | "radio"; children: ReactNode } & React.ComponentProps<"input">) {
  return (
    <label className="group relative cursor-pointer">
      <input type={type} className="peer sr-only" {...input} />
      <span className="flex items-center gap-2 rounded-full border-2 border-steel bg-paper px-4 py-2 text-base transition-transform select-none group-active:scale-[0.97] peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink hover:border-slate">
        {type === "checkbox" && (
          <svg
            viewBox="0 0 16 16"
            aria-hidden
            className="size-4 shrink-0 rounded-sm border-2 border-current fill-none stroke-current stroke-[2.5] [&>path]:opacity-0 group-has-[:checked]:[&>path]:opacity-100"
          >
            <path d="M3.5 8.5l3 3 6-6.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        {children}
      </span>
    </label>
  );
}

function Spinner() {
  return <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-ink border-t-transparent" />;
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
      <circle cx="24" cy="24" r="24" className="fill-awning" />
      <motion.path
        d="M14 25l7 7 13-15"
        fill="none"
        className="stroke-paper"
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
