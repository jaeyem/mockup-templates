"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { AvailabilityBadge } from "@/components/site/availability-badge";
import { saveSettings } from "@/lib/actions/settings";
import { settingsSchema } from "@/lib/validation";
import { adminInput, FieldShell, fieldAria } from "./ui";

type FormValues = z.input<typeof settingsSchema>;

const socials = [
  ["facebook", "Facebook"],
  ["instagram", "Instagram"],
  ["linkedin", "LinkedIn"],
  ["github", "GitHub"],
  ["tiktok", "TikTok"],
] as const;

export function SettingsForm({ initial }: { initial: FormValues }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm<FormValues, unknown, z.output<typeof settingsSchema>>({
    resolver: zodResolver(settingsSchema),
    defaultValues: initial,
  });
  const [on, text] = useWatch({ control, name: ["availabilityOn", "availabilityText"] });

  const onSubmit = (v: z.output<typeof settingsSchema>) => {
    setResult(null);
    start(async () => {
      const r = await saveSettings(v);
      setResult({ ok: r.ok, message: r.message ?? "Settings saved." });
      if (!r.ok) {
        for (const [k, message] of Object.entries(r.fieldErrors ?? {})) setError(k as keyof FormValues, { message });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-2xl space-y-10">
      <fieldset className="space-y-5">
        <legend className="text-xl font-medium">Availability badge</legend>
        <p className="-mt-2 text-base text-muted">Shown in the header and on the contact page.</p>
        <label className="flex items-center gap-2 text-base">
          <input type="checkbox" {...register("availabilityOn")} className="size-4 accent-accent" /> Show the badge
        </label>
        <FieldShell
          id="availabilityText"
          label="Badge text"
          hint="Like “Booking for March” or “Available for projects”."
          error={errors.availabilityText?.message}
        >
          <input
            {...register("availabilityText")}
            {...fieldAria("availabilityText", { hasHint: true, error: errors.availabilityText?.message })}
            className={adminInput}
          />
        </FieldShell>
        <div className="flex items-center gap-3 text-sm text-muted">
          Preview:
          {on ? <AvailabilityBadge text={text || "Available for projects"} /> : <span>Hidden</span>}
        </div>
      </fieldset>

      <fieldset className="space-y-5 border-t border-line pt-8">
        <legend className="text-xl font-medium">Contact</legend>
        <FieldShell
          id="contactEmail"
          label="Public email"
          hint="Shown in the footer and on the contact page. Leave empty to use the address in lib/site.ts. Inquiries are always emailed to the INQUIRY_EMAIL inbox."
          error={errors.contactEmail?.message}
        >
          <input
            {...register("contactEmail")}
            {...fieldAria("contactEmail", { hasHint: true, error: errors.contactEmail?.message })}
            type="email"
            className={adminInput}
          />
        </FieldShell>
        <FieldShell
          id="timeZone"
          label="Our time zone"
          hint="For the “Our time” clock in the footer. A name like Asia/Manila, America/New_York or Australia/Sydney."
          error={errors.timeZone?.message}
        >
          <input
            {...register("timeZone")}
            {...fieldAria("timeZone", { hasHint: true, error: errors.timeZone?.message })}
            autoComplete="off"
            spellCheck={false}
            className={adminInput}
          />
        </FieldShell>
      </fieldset>

      <fieldset className="space-y-5 border-t border-line pt-8">
        <legend className="text-xl font-medium">Social profiles</legend>
        <p className="-mt-2 text-base text-muted">Full addresses. Empty ones are hidden from the footer.</p>
        <div className="grid gap-5 sm:grid-cols-2">
          {socials.map(([key, label]) => {
            const id = `socials-${key}`;
            const error = errors.socials?.[key]?.message;
            return (
              <FieldShell key={key} id={id} label={label} error={error}>
                <input
                  {...register(`socials.${key}`)}
                  {...fieldAria(id, { error })}
                  type="url"
                  placeholder="https://"
                  className={adminInput}
                />
              </FieldShell>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-4 border-t border-line pt-6">
        <div aria-live="polite">
          {result && (
            <p
              role={result.ok ? "status" : "alert"}
              className={`rounded-field border-l-4 bg-surface px-4 py-3 text-base ${result.ok ? "border-success" : "border-danger text-danger"}`}
            >
              {result.message}
            </p>
          )}
        </div>
        <Button type="submit" loading={pending}>
          Save settings
        </Button>
      </div>
    </form>
  );
}
