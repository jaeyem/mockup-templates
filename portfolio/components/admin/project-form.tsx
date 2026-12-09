"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Markdown } from "@/components/site/markdown";
import { saveProject } from "@/lib/actions/projects";
import type { Project } from "@/lib/db/schema";
import { projectCategories } from "@/lib/site";
import { projectSchema, toList, type ProjectInput } from "@/lib/validation";
import { FormFooter } from "./form-footer";
import { ImageInput } from "./image-input";
import { adminInput, FieldShell, fieldAria } from "./ui";

const formSchema = projectSchema.extend({ techStack: z.string().max(800) });
type FormValues = z.input<typeof formSchema>;

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function ProjectForm({ project }: { project?: Project }) {
  const [pending, start] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [slugTouched, setSlugTouched] = useState(Boolean(project));

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,

    formState: { errors },
  } = useForm<FormValues, unknown, z.output<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: project?.title ?? "",
      slug: project?.slug ?? "",
      summary: project?.summary ?? "",
      content: project?.content ?? "## The problem\n\n\n## The solution\n\n\n## Key features\n\n- \n\n## Results\n\n",
      category: (project?.category as FormValues["category"]) ?? "Website",
      resultStat: project?.resultStat ?? "",
      platform: project?.platform ?? "",
      techStack: project?.techStack.join(", ") ?? "",
      coverImage: project?.coverImage ?? "",
      gallery: project?.gallery ?? [],
      liveUrl: project?.liveUrl ?? "",
      isFeatured: project?.isFeatured ?? false,
      sortOrder: project?.sortOrder ?? 0,
      status: project?.status ?? "draft",
    },
  });
  const gallery = useFieldArray({ control, name: "gallery" });
  const content = useWatch({ control, name: "content" });

  const onSubmit = (values: z.output<typeof formSchema>) => {
    setServerError(null);
    const input: ProjectInput = { ...values, techStack: toList(values.techStack) };
    start(async () => {
      const result = await saveProject(project?.id ?? null, input);
      if (result.ok) return;
      setServerError(result.message);
      for (const [path, message] of Object.entries(result.fieldErrors ?? {})) {
        setError(path as keyof FormValues, { message });
      }
    });
  };

  const err = (k: keyof FormValues) => errors[k]?.message as string | undefined;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-3xl space-y-6">
      <FieldShell id="title" label="Title" error={err("title")}>
        <input
          {...register("title", {
            onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
              if (!slugTouched) setValue("slug", slugify(e.target.value));
            },
          })}
          {...fieldAria("title", { error: err("title") })}
          className={adminInput}
        />
      </FieldShell>

      <FieldShell id="slug" label="Slug" hint="The end of the page address: /work/your-slug" error={err("slug")}>
        <input
          {...register("slug", { onChange: () => setSlugTouched(true) })}
          {...fieldAria("slug", { hasHint: true, error: err("slug") })}
          className={adminInput}
        />
      </FieldShell>

      <FieldShell
        id="summary"
        label="Summary"
        hint="One or two sentences. Shown on cards and in search results."
        error={err("summary")}
      >
        <textarea
          {...register("summary")}
          {...fieldAria("summary", { hasHint: true, error: err("summary") })}
          rows={2}
          className={adminInput}
        />
      </FieldShell>

      <div className="grid gap-6 sm:grid-cols-2">
        <FieldShell id="category" label="Category" error={err("category")}>
          <select
            {...register("category")}
            {...fieldAria("category", { error: err("category") })}
            className={adminInput}
          >
            {projectCategories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </FieldShell>
        <FieldShell
          id="techStack"
          label="Built with"
          hint="Comma-separated, like Next.js, Stripe"
          error={err("techStack")}
        >
          <input
            {...register("techStack")}
            {...fieldAria("techStack", { hasHint: true, error: err("techStack") })}
            className={adminInput}
          />
        </FieldShell>
        <FieldShell
          id="platform"
          label="Platform"
          hint="The main tool, like Next.js or Shopify"
          error={err("platform")}
        >
          <input
            {...register("platform")}
            {...fieldAria("platform", { hasHint: true, error: err("platform") })}
            className={adminInput}
          />
        </FieldShell>
        <FieldShell
          id="resultStat"
          label="Result"
          hint="One measured outcome, like 3× more bookings. Leave empty until you have one."
          error={err("resultStat")}
        >
          <input
            {...register("resultStat")}
            {...fieldAria("resultStat", { hasHint: true, error: err("resultStat") })}
            className={adminInput}
          />
        </FieldShell>
        <FieldShell id="liveUrl" label="Live site address" hint="Optional" error={err("liveUrl")}>
          <input
            {...register("liveUrl")}
            {...fieldAria("liveUrl", { hasHint: true, error: err("liveUrl") })}
            type="url"
            placeholder="https://"
            className={adminInput}
          />
        </FieldShell>
        <FieldShell id="sortOrder" label="Sort order" hint="Lower numbers show first" error={err("sortOrder")}>
          <input
            {...register("sortOrder", { valueAsNumber: true })}
            {...fieldAria("sortOrder", { hasHint: true, error: err("sortOrder") })}
            type="number"
            min={0}
            className={adminInput}
          />
        </FieldShell>
      </div>

      <fieldset className="flex flex-wrap gap-x-8 gap-y-3">
        <legend className="mb-2 text-base font-semibold">Visibility</legend>
        <label className="flex items-center gap-2 text-base">
          <input type="radio" value="draft" {...register("status")} className="size-4 accent-accent" /> Draft (hidden)
        </label>
        <label className="flex items-center gap-2 text-base">
          <input type="radio" value="published" {...register("status")} className="size-4 accent-accent" /> Published
        </label>
        <label className="flex items-center gap-2 text-base">
          <input type="checkbox" {...register("isFeatured")} className="size-4 accent-accent" /> Feature on the home
          page
        </label>
      </fieldset>

      <Controller
        control={control}
        name="coverImage"
        render={({ field, fieldState }) => (
          <ImageInput
            label="Cover image"
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />

      <fieldset>
        <legend className="text-base font-semibold">Gallery</legend>
        <p className="text-sm text-muted">
          Screens shown on the case study. Describe each one for people who can&apos;t see it.
        </p>
        <ul className="mt-3 space-y-5">
          {gallery.fields.map((f, i) => (
            <li key={f.id} className="rounded-field border border-line bg-surface p-4">
              <Controller
                control={control}
                name={`gallery.${i}.url`}
                render={({ field, fieldState }) => (
                  <ImageInput
                    label={`Image ${i + 1}`}
                    value={field.value}
                    onChange={field.onChange}
                    error={fieldState.error?.message}
                  />
                )}
              />
              <div className="mt-3">
                <FieldShell id={`gallery-${i}-alt`} label="Description (alt text)">
                  <input {...register(`gallery.${i}.alt`)} id={`gallery-${i}-alt`} className={adminInput} />
                </FieldShell>
              </div>
              <div className="mt-3 flex gap-4 text-base font-semibold">
                <button
                  type="button"
                  disabled={i === 0}
                  onClick={() => gallery.move(i, i - 1)}
                  className="text-muted hover:text-fg disabled:opacity-40"
                >
                  Move up
                </button>
                <button type="button" onClick={() => gallery.remove(i)} className="text-danger">
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => gallery.append({ url: "", alt: "" })}
          className="mt-3 rounded-field border-2 border-fg px-3 py-1.5 text-base font-semibold"
        >
          Add an image
        </button>
      </fieldset>

      <div>
        <div className="flex items-end justify-between gap-4">
          <label htmlFor="content" className="block text-base font-semibold">
            Case study
            <span className="block text-sm font-normal text-muted">
              Markdown: ## for headings, - for lists, **bold**.
            </span>
          </label>
          <div
            role="tablist"
            aria-label="Case study editor"
            className="flex rounded-field border-2 border-fg text-sm font-semibold"
          >
            {(["write", "preview"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`px-3 py-1 capitalize ${tab === t ? "bg-fg text-canvas" : ""}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-1.5">
          {tab === "write" ? (
            <textarea {...register("content")} id="content" rows={18} className={`${adminInput} font-mono text-sm`} />
          ) : (
            <div className="min-h-64 rounded-field border-2 border-line bg-surface p-5 text-base">
              {content.trim() ? <Markdown>{content}</Markdown> : <p className="text-muted">Nothing to preview yet.</p>}
            </div>
          )}
        </div>
      </div>

      <FormFooter
        pending={pending}
        cancelHref="/admin/projects"
        saveLabel={project ? "Save changes" : "Create project"}
        error={serverError}
      />
    </form>
  );
}
