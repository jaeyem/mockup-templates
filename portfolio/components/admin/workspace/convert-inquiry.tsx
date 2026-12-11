"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { adminInput, FieldShell } from "@/components/admin/ui";
import { FormAlert } from "@/components/auth/fields";
import { Button } from "@/components/ui/button";
import { convertInquiry } from "@/lib/actions/admin-workspace";

/**
 * "Start the project": creates the client's account (if they don't have one), the project with its five
 * timeline steps, marks the inquiry won, and emails the "Set your password" invite.
 */
export function ConvertInquiry({
  inquiryId,
  defaultTitle,
  packageId,
  packages,
  hasAccount,
}: {
  inquiryId: number;
  defaultTitle: string;
  packageId: number | null;
  packages: { id: number; name: string }[];
  hasAccount: boolean;
}) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const [title, setTitle] = useState(defaultTitle);
  const [pkg, setPkg] = useState(packageId ? String(packageId) : "");
  const [startDate, setStartDate] = useState(today);
  const [launch, setLaunch] = useState("");
  const [rounds, setRounds] = useState(2);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await convertInquiry({
        inquiryId,
        title,
        packageId: pkg ? Number(pkg) : null,
        startDate,
        estLaunchDate: launch,
        revisionRounds: rounds,
      });
      if (!result.ok || !result.data) return setError(result.ok ? "Something went wrong." : result.message);
      toast.success("Project started", {
        description: result.data.invited
          ? "We emailed them a link to set their password."
          : "They were notified in their dashboard.",
      });
      router.push(`/admin/client-projects/${result.data.projectId}`);
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      method="post"
      noValidate
      className="space-y-4 rounded-card border border-line bg-surface p-5"
    >
      <div>
        <h2 className="text-xl font-medium">Start the project</h2>
        <p className="mt-1 text-sm text-muted">
          {hasAccount
            ? "They already have an account, so the project appears in their dashboard straight away."
            : "Creates their account and emails a link to set a password. The inquiry is marked won."}
        </p>
      </div>
      {error && <FormAlert>{error}</FormAlert>}
      <FieldShell id="cv-title" label="Project name">
        <input
          id="cv-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={160}
          className={adminInput}
        />
      </FieldShell>
      <FieldShell id="cv-package" label="Package">
        <select id="cv-package" value={pkg} onChange={(e) => setPkg(e.target.value)} className={adminInput}>
          <option value="">Custom project</option>
          {packages.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </FieldShell>
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldShell id="cv-start" label="Start date">
          <input
            id="cv-start"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className={adminInput}
          />
        </FieldShell>
        <FieldShell id="cv-launch" label="Planned launch">
          <input
            id="cv-launch"
            type="date"
            value={launch}
            min={startDate}
            onChange={(e) => setLaunch(e.target.value)}
            className={adminInput}
          />
        </FieldShell>
      </div>
      <FieldShell id="cv-rounds" label="Revision rounds included">
        <input
          id="cv-rounds"
          type="number"
          min={0}
          max={10}
          value={rounds}
          onChange={(e) => setRounds(Number(e.target.value))}
          className={`${adminInput} max-w-28`}
        />
      </FieldShell>
      <Button type="submit" loading={pending}>
        {hasAccount ? "Start project" : "Start project and send invite"}
      </Button>
    </form>
  );
}
