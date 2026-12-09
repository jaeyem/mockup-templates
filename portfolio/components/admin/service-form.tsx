"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import { saveService } from "@/lib/actions/services";
import type { Service } from "@/lib/db/schema";
import { serviceSchema } from "@/lib/validation";
import { FormFooter } from "./form-footer";
import { ImageInput } from "./image-input";
import { adminInput, FieldShell, fieldAria } from "./ui";

type FormValues = z.input<typeof serviceSchema>;

export function ServiceForm({ service }: { service?: Service }) {
  const [pending, start] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues, unknown, z.output<typeof serviceSchema>>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: service?.name ?? "",
      description: service?.description ?? "",
      image: service?.image ?? "",
      sortOrder: service?.sortOrder ?? 0,
    },
  });
  const err = (k: keyof FormValues) => errors[k]?.message;

  const onSubmit = (v: z.output<typeof serviceSchema>) => {
    setServerError(null);
    start(async () => {
      const result = await saveService(service?.id ?? null, v);
      if (result.ok) return;
      setServerError(result.message);
      for (const [k, message] of Object.entries(result.fieldErrors ?? {})) setError(k as keyof FormValues, { message });
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-2xl space-y-6">
      <FieldShell id="name" label="Name" hint="Short, like “Online booking”." error={err("name")}>
        <input
          {...register("name")}
          {...fieldAria("name", { hasHint: true, error: err("name") })}
          className={adminInput}
        />
      </FieldShell>
      <FieldShell
        id="description"
        label="Description"
        hint="One or two sentences, written for a business owner."
        error={err("description")}
      >
        <textarea
          {...register("description")}
          {...fieldAria("description", { hasHint: true, error: err("description") })}
          rows={3}
          className={adminInput}
        />
      </FieldShell>
      <Controller
        control={control}
        name="image"
        render={({ field, fieldState }) => (
          <ImageInput label="Image" value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
        )}
      />
      <FieldShell id="sortOrder" label="Sort order" hint="Lower shows first." error={err("sortOrder")}>
        <input
          {...register("sortOrder", { valueAsNumber: true })}
          {...fieldAria("sortOrder", { hasHint: true, error: err("sortOrder") })}
          type="number"
          min={0}
          className={`${adminInput} max-w-40`}
        />
      </FieldShell>
      <FormFooter
        pending={pending}
        cancelHref="/admin/services"
        saveLabel={service ? "Save changes" : "Add service"}
        error={serverError}
      />
    </form>
  );
}
