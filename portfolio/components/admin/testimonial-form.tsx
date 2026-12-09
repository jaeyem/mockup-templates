"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { saveTestimonial } from "@/lib/actions/testimonials";
import type { Testimonial } from "@/lib/db/schema";
import { testimonialSchema } from "@/lib/validation";
import { FormFooter } from "./form-footer";
import { ImageInput } from "./image-input";
import { adminInput, FieldShell, fieldAria } from "./ui";

const formSchema = testimonialSchema.extend({ projectId: z.string() });
type FormValues = z.input<typeof formSchema>;

export function TestimonialForm({
  testimonial,
  projects,
}: {
  testimonial?: Testimonial;
  projects: { id: number; title: string }[];
}) {
  const [pending, start] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues, unknown, z.output<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      clientName: testimonial?.clientName ?? "",
      businessName: testimonial?.businessName ?? "",
      quote: testimonial?.quote ?? "",
      avatar: testimonial?.avatar ?? "",
      projectId: testimonial?.projectId?.toString() ?? "",
      isVisible: testimonial?.isVisible ?? false,
    },
  });
  const err = (k: keyof FormValues) => errors[k]?.message;

  const onSubmit = (v: z.output<typeof formSchema>) => {
    setServerError(null);
    start(async () => {
      const result = await saveTestimonial(testimonial?.id ?? null, {
        ...v,
        projectId: v.projectId ? Number(v.projectId) : null,
      });
      if (result.ok) return;
      setServerError(result.message);
      for (const [k, message] of Object.entries(result.fieldErrors ?? {})) setError(k as keyof FormValues, { message });
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-2xl space-y-6">
      <p className="rounded-field border-l-4 border-accent bg-surface px-4 py-3 text-base">
        Only add words a client actually said or wrote, with their permission to publish them.
      </p>
      <div className="grid gap-6 sm:grid-cols-2">
        <FieldShell id="clientName" label="Client's name" error={err("clientName")}>
          <input
            {...register("clientName")}
            {...fieldAria("clientName", { error: err("clientName") })}
            className={adminInput}
          />
        </FieldShell>
        <FieldShell id="businessName" label="Business" error={err("businessName")}>
          <input
            {...register("businessName")}
            {...fieldAria("businessName", { error: err("businessName") })}
            className={adminInput}
          />
        </FieldShell>
      </div>
      <FieldShell id="quote" label="Quote" error={err("quote")}>
        <textarea
          {...register("quote")}
          {...fieldAria("quote", { error: err("quote") })}
          rows={4}
          className={adminInput}
        />
      </FieldShell>
      <Controller
        control={control}
        name="avatar"
        render={({ field, fieldState }) => (
          <ImageInput
            label="Client photo (optional)"
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      <p className="-mt-3 text-sm text-muted">
        Visible testimonials with a photo also appear as the small row of faces in the home page hero.
      </p>
      <FieldShell
        id="projectId"
        label="Related project"
        hint="Optional. Adds a link to the case study."
        error={err("projectId")}
      >
        <select
          {...register("projectId")}
          {...fieldAria("projectId", { hasHint: true, error: err("projectId") })}
          className={adminInput}
        >
          <option value="">None</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </FieldShell>
      <label className="flex items-center gap-2 text-base">
        <input type="checkbox" {...register("isVisible")} className="size-4 accent-accent" /> Show on the website
      </label>
      <FormFooter
        pending={pending}
        cancelHref="/admin/testimonials"
        saveLabel={testimonial ? "Save changes" : "Add testimonial"}
        error={serverError}
      />
    </form>
  );
}
