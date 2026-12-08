"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { saveService } from "@/lib/actions/services";
import type { Service } from "@/lib/db/schema";
import { site } from "@/lib/site";
import { serviceSchema } from "@/lib/validation";
import { FormFooter } from "./form-footer";
import { adminInput, FieldShell, fieldAria } from "./ui";

const formSchema = serviceSchema.extend({
  features: z.string().max(4000),
  startingPrice: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d+$/.test(v), "Enter a whole number, or leave it empty."),
});
type FormValues = z.input<typeof formSchema>;

export function ServiceForm({ service }: { service?: Service }) {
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
      name: service?.name ?? "",
      description: service?.description ?? "",
      features: service?.features.join("\n") ?? "",
      startingPrice: service?.startingPrice?.toString() ?? "",
      timeline: service?.timeline ?? "",
      sortOrder: service?.sortOrder ?? 0,
    },
  });
  const err = (k: keyof FormValues) => errors[k]?.message;

  const onSubmit = (v: z.output<typeof formSchema>) => {
    setServerError(null);
    start(async () => {
      const result = await saveService(service?.id ?? null, {
        ...v,
        features: v.features
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean),
        startingPrice: v.startingPrice === "" ? null : Number(v.startingPrice),
      });
      if (result.ok) return;
      setServerError(result.message);
      for (const [k, message] of Object.entries(result.fieldErrors ?? {})) setError(k as keyof FormValues, { message });
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-2xl space-y-6">
      <FieldShell id="name" label="Name" error={err("name")}>
        <input {...register("name")} {...fieldAria("name", { error: err("name") })} className={adminInput} />
      </FieldShell>
      <FieldShell
        id="description"
        label="Description"
        hint="One sentence, written for a business owner."
        error={err("description")}
      >
        <textarea
          {...register("description")}
          {...fieldAria("description", { hasHint: true, error: err("description") })}
          rows={2}
          className={adminInput}
        />
      </FieldShell>
      <FieldShell id="features" label="What's included" hint="One item per line." error={err("features")}>
        <textarea
          {...register("features")}
          {...fieldAria("features", { hasHint: true, error: err("features") })}
          rows={5}
          className={adminInput}
        />
      </FieldShell>
      <div className="grid gap-6 sm:grid-cols-3">
        <FieldShell
          id="startingPrice"
          label={`Starting price (${site.currency.code})`}
          hint="Empty shows “Quoted per project”."
          error={err("startingPrice")}
        >
          <input
            {...register("startingPrice")}
            {...fieldAria("startingPrice", { hasHint: true, error: err("startingPrice") })}
            inputMode="numeric"
            className={adminInput}
          />
        </FieldShell>
        <FieldShell id="timeline" label="Typical timeline" hint="Like “2 to 3 weeks”." error={err("timeline")}>
          <input
            {...register("timeline")}
            {...fieldAria("timeline", { hasHint: true, error: err("timeline") })}
            className={adminInput}
          />
        </FieldShell>
        <FieldShell id="sortOrder" label="Sort order" hint="Lower shows first." error={err("sortOrder")}>
          <input
            {...register("sortOrder", { valueAsNumber: true })}
            {...fieldAria("sortOrder", { hasHint: true, error: err("sortOrder") })}
            type="number"
            min={0}
            className={adminInput}
          />
        </FieldShell>
      </div>
      <FormFooter
        pending={pending}
        cancelHref="/admin/services"
        saveLabel={service ? "Save changes" : "Create service"}
        error={serverError}
      />
    </form>
  );
}
