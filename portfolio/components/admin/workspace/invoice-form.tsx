"use client";

import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { adminInput, FieldShell } from "@/components/admin/ui";
import { FormAlert } from "@/components/auth/fields";
import { Button } from "@/components/ui/button";
import { createInvoice } from "@/lib/actions/admin-workspace";
import { useUnsavedChanges } from "@/lib/hooks/use-unsaved-changes";

type Line = { key: number; description: string; amount: string };

const usd = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
const toCents = (v: string) => Math.round(Number(v.replace(/[^0-9.]/g, "")) * 100) || 0;
const addDays = (iso: string, days: number) =>
  new Date(new Date(`${iso}T00:00:00Z`).getTime() + days * 86_400_000).toISOString().slice(0, 10);

/** A new invoice in US dollars. Numbered SV-year-0001 in order; the client is notified. */
export function InvoiceForm({
  clients,
  projects,
  defaultClientId,
}: {
  clients: { id: string; name: string; email: string; businessName: string | null }[];
  projects: { id: number; title: string; clientId: string }[];
  defaultClientId?: string;
}) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const [clientId, setClientId] = useState(defaultClientId ?? "");
  const [projectId, setProjectId] = useState("");
  const [lines, setLines] = useState<Line[]>([{ key: 1, description: "", amount: "" }]);
  const [issuedAt, setIssuedAt] = useState(today);
  const [dueDate, setDueDate] = useState(addDays(today, 14));
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const total = lines.reduce((sum, l) => sum + toCents(l.amount), 0);
  const clientProjects = projects.filter((p) => p.clientId === clientId);
  const dirty = lines.some((l) => l.description || l.amount) || Boolean(notes);
  useUnsavedChanges(dirty && !pending, "This invoice isn't saved. Leave anyway?");

  const update = (key: number, patch: Partial<Line>) =>
    setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await createInvoice({
        clientId,
        projectId: projectId ? Number(projectId) : null,
        items: lines.map((l) => ({ description: l.description, amountCents: toCents(l.amount) })),
        issuedAt,
        dueDate,
        notes,
      });
      if (!result.ok || !result.data) return setError(result.ok ? "Something went wrong." : result.message);
      toast.success(`Invoice ${result.data.number} created`, { description: "The client was notified." });
      setLines([{ key: 1, description: "", amount: "" }]);
      setNotes("");
      router.push("/admin/invoices");
    });
  }

  return (
    <form onSubmit={onSubmit} method="post" noValidate className="max-w-3xl space-y-6">
      {error && <FormAlert>{error}</FormAlert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldShell id="inv-client" label="Client">
          <select
            id="inv-client"
            value={clientId}
            onChange={(e) => {
              setClientId(e.target.value);
              setProjectId("");
            }}
            className={adminInput}
          >
            <option value="">Choose a client</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.businessName ? `${c.businessName} (${c.name})` : c.name}
              </option>
            ))}
          </select>
        </FieldShell>
        <FieldShell id="inv-project" label="Project">
          <select
            id="inv-project"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            disabled={!clientProjects.length}
            className={adminInput}
          >
            <option value="">{clientProjects.length ? "Not tied to a project" : "No projects yet"}</option>
            {clientProjects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </FieldShell>
      </div>

      <fieldset>
        <legend className="text-base font-medium">Lines</legend>
        <div className="mt-2 space-y-2">
          {lines.map((l, i) => (
            <div key={l.key} className="grid grid-cols-[1fr_9rem_2.5rem] gap-2">
              <input
                aria-label={`Line ${i + 1} description`}
                value={l.description}
                onChange={(e) => update(l.key, { description: e.target.value })}
                placeholder="Website build, deposit (50%)"
                maxLength={200}
                className={adminInput}
              />
              <input
                aria-label={`Line ${i + 1} amount in US dollars`}
                inputMode="decimal"
                value={l.amount}
                onChange={(e) => update(l.key, { amount: e.target.value })}
                placeholder="0.00"
                className={`${adminInput} text-right tabular-nums`}
              />
              <button
                type="button"
                aria-label={`Remove line ${i + 1}`}
                disabled={lines.length === 1}
                onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))}
                className="grid place-items-center rounded-field text-muted hover:bg-raised hover:text-fg disabled:opacity-30"
              >
                <X aria-hidden className="size-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between gap-4">
          <Button
            type="button"
            variant="ghost"
            onClick={() =>
              setLines((ls) => [...ls, { key: Math.max(...ls.map((x) => x.key)) + 1, description: "", amount: "" }])
            }
            disabled={lines.length >= 20}
          >
            <Plus aria-hidden className="size-4" />
            Add a line
          </Button>
          <p className="text-lg">
            Total <strong className="tabular-nums">{usd(total)}</strong>
          </p>
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <FieldShell id="inv-issued" label="Issue date">
          <input
            id="inv-issued"
            type="date"
            value={issuedAt}
            onChange={(e) => setIssuedAt(e.target.value)}
            className={adminInput}
          />
        </FieldShell>
        <FieldShell id="inv-due" label="Due date">
          <input
            id="inv-due"
            type="date"
            value={dueDate}
            min={issuedAt}
            onChange={(e) => setDueDate(e.target.value)}
            className={adminInput}
          />
        </FieldShell>
      </div>
      <FieldShell id="inv-notes" label="Notes" hint="Printed on the invoice, like payment details.">
        <textarea
          id="inv-notes"
          rows={3}
          maxLength={1000}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          aria-describedby="inv-notes-hint"
          className={adminInput}
        />
      </FieldShell>
      <Button type="submit" loading={pending}>
        Create invoice and notify client
      </Button>
    </form>
  );
}
