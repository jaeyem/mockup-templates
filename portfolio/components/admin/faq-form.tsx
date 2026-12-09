"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { saveFaq } from "@/lib/actions/faqs";
import type { Faq } from "@/lib/db/schema";
import { faqSchema } from "@/lib/validation";
import { FormFooter } from "./form-footer";
import { adminInput, FieldShell, fieldAria } from "./ui";

type FormValues = z.input<typeof faqSchema>;

export function FaqForm({ faq }: { faq?: Faq }) {
  const [pending, start] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues, unknown, z.output<typeof faqSchema>>({
    resolver: zodResolver(faqSchema),
    defaultValues: { question: faq?.question ?? "", answer: faq?.answer ?? "", sortOrder: faq?.sortOrder ?? 0 },
  });
  const err = (k: keyof FormValues) => errors[k]?.message;

  const onSubmit = (v: z.output<typeof faqSchema>) => {
    setServerError(null);
    start(async () => {
      const result = await saveFaq(faq?.id ?? null, v);
      if (result.ok) return;
      setServerError(result.message);
      for (const [k, message] of Object.entries(result.fieldErrors ?? {})) setError(k as keyof FormValues, { message });
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-2xl space-y-6">
      <FieldShell id="question" label="Question" hint="Phrased the way a client would ask it." error={err("question")}>
        <input
          {...register("question")}
          {...fieldAria("question", { hasHint: true, error: err("question") })}
          className={adminInput}
        />
      </FieldShell>
      <FieldShell
        id="answer"
        label="Answer"
        hint="Plain text. A blank line starts a new paragraph."
        error={err("answer")}
      >
        <textarea
          {...register("answer")}
          {...fieldAria("answer", { hasHint: true, error: err("answer") })}
          rows={6}
          className={adminInput}
        />
      </FieldShell>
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
        cancelHref="/admin/faqs"
        saveLabel={faq ? "Save changes" : "Add question"}
        error={serverError}
      />
    </form>
  );
}
