"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { saveTemplate } from "@/lib/actions/templates";
import type { Template } from "@/lib/db/schema";
import { templateSchema, toLines } from "@/lib/validation";
import { FormFooter } from "./form-footer";
import { ImageInput } from "./image-input";
import { adminInput, FieldShell, fieldAria } from "./ui";

const formSchema = templateSchema.extend({ features: z.string().max(4000) });
type FormValues = z.input<typeof formSchema>;

export function TemplateForm({ template }: { template?: Template }) {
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
      name: template?.name ?? "",
      slug: template?.slug ?? "",
      businessType: template?.businessType ?? "",
      description: template?.description ?? "",
      features: template?.features.join("\n") ?? "",
      startingPrice: template?.startingPrice ?? 300,
      previewImage: template?.previewImage ?? "",
      livePreviewUrl: template?.livePreviewUrl ?? "",
      sortOrder: template?.sortOrder ?? 0,
      isPublished: template?.isPublished ?? true,
    },
  });
  const err = (k: keyof FormValues) => errors[k]?.message;

  const onSubmit = (v: z.output<typeof formSchema>) => {
    setServerError(null);
    start(async () => {
      const result = await saveTemplate(template?.id ?? null, { ...v, features: toLines(v.features) });
      if (result.ok) return;
      setServerError(result.message);
      for (const [k, message] of Object.entries(result.fieldErrors ?? {})) setError(k as keyof FormValues, { message });
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-3xl space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <FieldShell id="name" label="Name" hint="Like “Problem picker”." error={err("name")}>
          <input
            {...register("name")}
            {...fieldAria("name", { hasHint: true, error: err("name") })}
            className={adminInput}
          />
        </FieldShell>
        <FieldShell id="slug" label="Slug" hint="The page address: /templates/your-slug" error={err("slug")}>
          <input
            {...register("slug")}
            {...fieldAria("slug", { hasHint: true, error: err("slug") })}
            className={adminInput}
          />
        </FieldShell>
        <FieldShell id="businessType" label="Business type" hint="Like Plumbing or Café." error={err("businessType")}>
          <input
            {...register("businessType")}
            {...fieldAria("businessType", { hasHint: true, error: err("businessType") })}
            className={adminInput}
          />
        </FieldShell>
        <FieldShell id="startingPrice" label="Starting price (USD)" hint="Whole dollars." error={err("startingPrice")}>
          <input
            {...register("startingPrice", { valueAsNumber: true })}
            {...fieldAria("startingPrice", { hasHint: true, error: err("startingPrice") })}
            type="number"
            min={0}
            inputMode="numeric"
            className={adminInput}
          />
        </FieldShell>
      </div>
      <FieldShell
        id="description"
        label="Description"
        hint="One or two lines on who it suits."
        error={err("description")}
      >
        <textarea
          {...register("description")}
          {...fieldAria("description", { hasHint: true, error: err("description") })}
          rows={2}
          className={adminInput}
        />
      </FieldShell>
      <FieldShell
        id="features"
        label="Features"
        hint="One per line. The first four show in the carousel."
        error={err("features")}
      >
        <textarea
          {...register("features")}
          {...fieldAria("features", { hasHint: true, error: err("features") })}
          rows={5}
          className={adminInput}
        />
      </FieldShell>
      <Controller
        control={control}
        name="previewImage"
        render={({ field, fieldState }) => (
          <ImageInput
            label="Full-page screenshot"
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      <div className="grid gap-6 sm:grid-cols-[1fr_10rem]">
        <FieldShell
          id="livePreviewUrl"
          label="Live preview address"
          hint="A file in public/previews, like /previews/plumbing.html, or an https:// address."
          error={err("livePreviewUrl")}
        >
          <input
            {...register("livePreviewUrl")}
            {...fieldAria("livePreviewUrl", { hasHint: true, error: err("livePreviewUrl") })}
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
      <label className="flex items-center gap-2 text-base">
        <input type="checkbox" {...register("isPublished")} className="size-4 accent-accent" /> Show on the website
      </label>
      <FormFooter
        pending={pending}
        cancelHref="/admin/templates"
        saveLabel={template ? "Save changes" : "Add template"}
        error={serverError}
      />
    </form>
  );
}
