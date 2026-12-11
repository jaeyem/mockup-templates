"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import { saveTeamMember } from "@/lib/actions/team";
import type { TeamMember } from "@/lib/db/schema";
import { teamMemberSchema } from "@/lib/validation";
import { FormFooter } from "./form-footer";
import { ImageInput } from "./image-input";
import { adminInput, FieldShell, fieldAria } from "./ui";

type FormValues = z.input<typeof teamMemberSchema>;

export function TeamForm({ member }: { member?: TeamMember }) {
  const [pending, start] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues, unknown, z.output<typeof teamMemberSchema>>({
    resolver: zodResolver(teamMemberSchema),
    defaultValues: {
      name: member?.name ?? "",
      role: member?.role ?? "Developer",
      photo: member?.photo ?? "",
      shortBio: member?.shortBio ?? "",
      sortOrder: member?.sortOrder ?? 0,
      isVisible: member?.isVisible ?? true,
    },
  });
  const err = (k: keyof FormValues) => errors[k]?.message;

  const onSubmit = (v: z.output<typeof teamMemberSchema>) => {
    setServerError(null);
    start(async () => {
      const result = await saveTeamMember(member?.id ?? null, v);
      if (result.ok) return;
      setServerError(result.message);
      for (const [k, message] of Object.entries(result.fieldErrors ?? {})) setError(k as keyof FormValues, { message });
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-2xl space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <FieldShell id="name" label="Name" error={err("name")}>
          <input {...register("name")} {...fieldAria("name", { error: err("name") })} className={adminInput} />
        </FieldShell>
        <FieldShell id="role" label="Role" hint="Like Developer." error={err("role")}>
          <input
            {...register("role")}
            {...fieldAria("role", { hasHint: true, error: err("role") })}
            className={adminInput}
          />
        </FieldShell>
      </div>
      <Controller
        control={control}
        name="photo"
        render={({ field, fieldState }) => (
          <ImageInput label="Photo" value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
        )}
      />
      <p className="-mt-3 text-sm text-muted">
        A portrait, cropped 4:5 (for example 800 × 1000), from mid-chest up with the face in the top third. Its alt text
        is “Name, Role at StudioVertix”.
      </p>
      <FieldShell
        id="shortBio"
        label="Personal note (optional)"
        hint="One line in their own words, shown under the name."
        error={err("shortBio")}
      >
        <input
          {...register("shortBio")}
          {...fieldAria("shortBio", { hasHint: true, error: err("shortBio") })}
          className={adminInput}
        />
      </FieldShell>
      <FieldShell id="sortOrder" label="Sort order" hint="Lower shows first." error={err("sortOrder")}>
        <input
          {...register("sortOrder", { valueAsNumber: true })}
          {...fieldAria("sortOrder", { hasHint: true, error: err("sortOrder") })}
          type="number"
          min={0}
          inputMode="numeric"
          className={`${adminInput} max-w-40`}
        />
      </FieldShell>
      <label className="flex items-center gap-2 text-base">
        <input type="checkbox" {...register("isVisible")} className="size-4 accent-accent" /> Show on the website
      </label>
      <FormFooter
        pending={pending}
        cancelHref="/admin/team"
        saveLabel={member ? "Save changes" : "Add person"}
        error={serverError}
      />
    </form>
  );
}
