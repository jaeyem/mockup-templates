"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { saveTemplate } from "@/lib/actions/templates";
import type { Template } from "@/lib/db/schema";
import { hostedTemplateUrl } from "@/lib/template-host";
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
      mobilePreviewImage: template?.mobilePreviewImage ?? "",
      previewUrlLabel: template?.previewUrlLabel ?? "",
      accentColor: template?.accentColor ?? "#ff6b2c",
      livePreviewUrl: template?.livePreviewUrl ?? "",
      sortOrder: template?.sortOrder ?? 0,
      isPublished: template?.isPublished ?? true,
    },
  });
  const err = (k: keyof FormValues) => errors[k]?.message;
  const accent = useWatch({ control, name: "accentColor" });
  const validAccent = /^#[0-9a-fA-F]{6}$/.test(accent ?? "") ? accent : "#ff6b2c";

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
      <Controller
        control={control}
        name="mobilePreviewImage"
        render={({ field, fieldState }) => (
          <ImageInput
            label="Phone screenshot (optional)"
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      <p className="-mt-3 text-sm text-muted">
        A full-page screenshot at phone width (390 px, taken at 2×). It turns on the Desktop / Mobile switch in the home
        page carousel. Keep it under about 11,000 px tall.
      </p>
      <div className="grid gap-6 sm:grid-cols-[1fr_14rem]">
        <FieldShell
          id="previewUrlLabel"
          label="Address in the browser bar"
          hint="Display only. Empty shows this site's address and /preview/<slug>."
          error={err("previewUrlLabel")}
        >
          <input
            {...register("previewUrlLabel")}
            {...fieldAria("previewUrlLabel", { hasHint: true, error: err("previewUrlLabel") })}
            className={adminInput}
          />
        </FieldShell>
        <FieldShell
          id="accentColor"
          label="Accent colour"
          hint="The glow behind the preview. Six-digit hex."
          error={err("accentColor")}
        >
          <div className="flex items-center gap-3">
            <Controller
              control={control}
              name="accentColor"
              render={({ field }) => (
                <input
                  type="color"
                  aria-label="Pick the accent colour"
                  value={validAccent}
                  onChange={(e) => field.onChange(e.target.value)}
                  className="h-11 w-12 shrink-0 cursor-pointer rounded-field border border-line-strong bg-surface p-1"
                />
              )}
            />
            <input
              {...register("accentColor")}
              {...fieldAria("accentColor", { hasHint: true, error: err("accentColor") })}
              spellCheck={false}
              className={adminInput}
            />
          </div>
        </FieldShell>
      </div>
      <div className="grid gap-6 sm:grid-cols-[1fr_10rem]">
        <FieldShell
          id="livePreviewUrl"
          label="Live preview address"
          hint={`For a template on the template host, its address, like ${hostedTemplateUrl("plumber-modern")}: it's shown framed on this site. Leave empty to use this template's own demo page (templates/<slug>.html), or another demo page like /previews/plumbing.html. Any other https:// address opens in a new tab. A published template needs a preview that works.`}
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
