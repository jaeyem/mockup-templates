"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { savePackage } from "@/lib/actions/pricing";
import type { PricingPackage } from "@/lib/db/schema";
import { pricingSchema, toLines } from "@/lib/validation";
import { FormFooter } from "./form-footer";
import { adminInput, FieldShell, fieldAria } from "./ui";

const formSchema = pricingSchema.extend({
  features: z.string().max(4000),
  priceAud: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d+$/.test(v), "Enter a whole number, or leave it empty."),
});
type FormValues = z.input<typeof formSchema>;

export function PricingForm({ pkg }: { pkg?: PricingPackage }) {
  const [pending, start] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues, unknown, z.output<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: pkg?.name ?? "",
      summary: pkg?.summary ?? "",
      priceUsd: pkg?.priceUsd ?? 0,
      priceAud: pkg?.priceAud?.toString() ?? "",
      isFromPrice: pkg?.isFromPrice ?? false,
      billing: pkg?.billing ?? "one_time",
      features: pkg?.features.join("\n") ?? "",
      isHighlighted: pkg?.isHighlighted ?? false,
      ctaLabel: pkg?.ctaLabel ?? "Start a project",
      sortOrder: pkg?.sortOrder ?? 0,
    },
  });
  const err = (k: keyof FormValues) => errors[k]?.message;

  const onSubmit = (v: z.output<typeof formSchema>) => {
    setServerError(null);
    start(async () => {
      const result = await savePackage(pkg?.id ?? null, {
        ...v,
        features: toLines(v.features),
        priceAud: v.priceAud === "" ? null : Number(v.priceAud),
      });
      if (result.ok) return;
      setServerError(result.message);
      for (const [k, message] of Object.entries(result.fieldErrors ?? {})) setError(k as keyof FormValues, { message });
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-3xl space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <FieldShell id="name" label="Name" hint="Like Starter or Business." error={err("name")}>
          <input
            {...register("name")}
            {...fieldAria("name", { hasHint: true, error: err("name") })}
            className={adminInput}
          />
        </FieldShell>
        <FieldShell id="ctaLabel" label="Button text" hint="Like “Start with Starter”." error={err("ctaLabel")}>
          <input
            {...register("ctaLabel")}
            {...fieldAria("ctaLabel", { hasHint: true, error: err("ctaLabel") })}
            className={adminInput}
          />
        </FieldShell>
      </div>
      <FieldShell id="summary" label="Who it's for" hint="One line under the name." error={err("summary")}>
        <input
          {...register("summary")}
          {...fieldAria("summary", { hasHint: true, error: err("summary") })}
          className={adminInput}
        />
      </FieldShell>
      <div className="grid gap-6 sm:grid-cols-3">
        <FieldShell id="priceUsd" label="Price (USD)" hint="Whole dollars." error={err("priceUsd")}>
          <input
            {...register("priceUsd", { valueAsNumber: true })}
            {...fieldAria("priceUsd", { hasHint: true, error: err("priceUsd") })}
            type="number"
            min={0}
            inputMode="numeric"
            className={adminInput}
          />
        </FieldShell>
        <FieldShell
          id="priceAud"
          label="Price in A$ (optional)"
          hint="Whole Australian dollars. Shown as “≈ A$…” under the US price. Leave empty to hide it."
          error={err("priceAud")}
        >
          <input
            {...register("priceAud")}
            {...fieldAria("priceAud", { hasHint: true, error: err("priceAud") })}
            inputMode="numeric"
            className={adminInput}
          />
        </FieldShell>
        <FieldShell id="billing" label="Billing" error={err("billing")}>
          <select {...register("billing")} {...fieldAria("billing", { error: err("billing") })} className={adminInput}>
            <option value="one_time">One-time</option>
            <option value="monthly">Monthly</option>
          </select>
        </FieldShell>
      </div>
      <FieldShell id="features" label="What's included" hint="One item per line." error={err("features")}>
        <textarea
          {...register("features")}
          {...fieldAria("features", { hasHint: true, error: err("features") })}
          rows={6}
          className={adminInput}
        />
      </FieldShell>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
        <FieldShell id="sortOrder" label="Sort order" hint="Lower shows first." error={err("sortOrder")}>
          <input
            {...register("sortOrder", { valueAsNumber: true })}
            {...fieldAria("sortOrder", { hasHint: true, error: err("sortOrder") })}
            type="number"
            min={0}
            className={`${adminInput} w-32`}
          />
        </FieldShell>
        <label className="flex items-center gap-2 py-3 text-base">
          <input type="checkbox" {...register("isFromPrice")} className="size-4 accent-accent" /> Show as “from” price
        </label>
        <label className="flex items-center gap-2 py-3 text-base">
          <input type="checkbox" {...register("isHighlighted")} className="size-4 accent-accent" /> Mark as most popular
        </label>
      </div>
      <FormFooter
        pending={pending}
        cancelHref="/admin/pricing"
        saveLabel={pkg ? "Save changes" : "Add package"}
        error={serverError}
      />
    </form>
  );
}
