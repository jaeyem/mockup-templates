"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { adminInput, FieldShell } from "@/components/admin/ui";
import { FormAlert } from "@/components/auth/fields";
import { Button } from "@/components/ui/button";
import { updateClientProject } from "@/lib/actions/admin-workspace";
import { useUnsavedChanges } from "@/lib/hooks/use-unsaved-changes";
import { stageLabels, stages, type Stage } from "@/lib/stages";
import { cn } from "@/lib/utils";

export type EditableProject = {
  id: number;
  title: string;
  status: Stage;
  progress: number;
  stagingUrl: string;
  startDate: string;
  estLaunchDate: string;
  revisionRounds: number;
  milestones: Record<Stage, string>;
};

/** Stage, progress, preview link, dates and revision rounds. Saving tells the client what changed. */
export function ProjectEditor({ project }: { project: EditableProject }) {
  const router = useRouter();
  const [form, setForm] = useState(project);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const dirty = JSON.stringify(form) !== JSON.stringify(project);
  useUnsavedChanges(dirty, "Your project changes aren't saved. Leave anyway?");
  const set = <K extends keyof EditableProject>(key: K, value: EditableProject[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await updateClientProject({
        id: form.id,
        title: form.title,
        status: form.status,
        progress: form.progress,
        stagingUrl: form.stagingUrl,
        startDate: form.startDate,
        estLaunchDate: form.estLaunchDate,
        revisionRounds: form.revisionRounds,
        milestones: stages.map((stage) => ({ stage, dueDate: form.milestones[stage] })),
      });
      if (!result.ok) return setError(result.message);
      toast.success(result.message ?? "Saved");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} method="post" noValidate className="space-y-6">
      {error && <FormAlert>{error}</FormAlert>}
      <FieldShell id="pe-title" label="Project name">
        <input
          id="pe-title"
          value={form.title}
          maxLength={160}
          onChange={(e) => set("title", e.target.value)}
          className={adminInput}
        />
      </FieldShell>

      <fieldset>
        <legend className="text-base font-medium">Stage</legend>
        <div className="mt-2 grid grid-cols-5 overflow-hidden rounded-field border border-line-strong">
          {stages.map((stage, i) => (
            <label
              key={stage}
              className={cn(
                "relative cursor-pointer px-2 py-2.5 text-center text-sm font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-accent",
                i > 0 && "border-l border-line-strong",
                form.status === stage
                  ? "bg-accent text-on-accent"
                  : stages.indexOf(stage) < stages.indexOf(form.status)
                    ? "bg-raised text-fg"
                    : "text-muted hover:bg-raised",
              )}
            >
              <input
                type="radio"
                name="stage"
                value={stage}
                checked={form.status === stage}
                onChange={() => set("status", stage)}
                className="sr-only"
              />
              {stageLabels[stage]}
            </label>
          ))}
        </div>
        <p className="mt-1.5 text-sm text-muted">Earlier stages are marked done; the client sees a check for each.</p>
      </fieldset>

      <FieldShell id="pe-progress" label={`Progress: ${form.progress}%`}>
        <input
          id="pe-progress"
          type="range"
          min={0}
          max={100}
          step={5}
          value={form.progress}
          onChange={(e) => set("progress", Number(e.target.value))}
          className="w-full accent-[var(--color-accent)]"
        />
      </FieldShell>

      <FieldShell id="pe-staging" label="Preview link" hint="Where the client can see the work in progress.">
        <input
          id="pe-staging"
          type="url"
          inputMode="url"
          placeholder="https://"
          value={form.stagingUrl}
          onChange={(e) => set("stagingUrl", e.target.value)}
          aria-describedby="pe-staging-hint"
          className={adminInput}
        />
      </FieldShell>

      <div className="grid gap-4 sm:grid-cols-3">
        <FieldShell id="pe-start" label="Start date">
          <input
            id="pe-start"
            type="date"
            value={form.startDate}
            onChange={(e) => set("startDate", e.target.value)}
            className={adminInput}
          />
        </FieldShell>
        <FieldShell id="pe-launch" label="Planned launch">
          <input
            id="pe-launch"
            type="date"
            value={form.estLaunchDate}
            onChange={(e) => set("estLaunchDate", e.target.value)}
            className={adminInput}
          />
        </FieldShell>
        <FieldShell id="pe-rounds" label="Revision rounds">
          <input
            id="pe-rounds"
            type="number"
            min={0}
            max={10}
            value={form.revisionRounds}
            onChange={(e) => set("revisionRounds", Number(e.target.value))}
            className={adminInput}
          />
        </FieldShell>
      </div>

      <fieldset>
        <legend className="text-base font-medium">Timeline dates</legend>
        <div className="mt-2 max-w-md divide-y divide-line border-y border-line">
          {stages.map((stage) => {
            const done = form.status === "live" || stages.indexOf(stage) < stages.indexOf(form.status);
            return (
              <label key={stage} className="grid grid-cols-[6rem_1fr_3.5rem] items-center gap-3 py-2 text-base">
                <span>{stageLabels[stage]}</span>
                <input
                  type="date"
                  value={form.milestones[stage]}
                  onChange={(e) => set("milestones", { ...form.milestones, [stage]: e.target.value })}
                  className={`${adminInput} py-2`}
                />
                <span className={cn("text-sm", done ? "text-success" : "text-muted")}>{done ? "Done" : ""}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex items-center gap-4">
        <Button type="submit" loading={pending} disabled={!dirty}>
          Save and notify client
        </Button>
        {dirty && !pending && <span className="text-sm text-muted">Unsaved changes</span>}
      </div>
    </form>
  );
}
