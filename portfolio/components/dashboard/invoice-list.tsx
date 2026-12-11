"use client";

import { Download, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { inputClass } from "@/components/auth/fields";
import { formatDay, formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Pill } from "./ui";

export type InvoiceRow = {
  id: number;
  number: string;
  description: string;
  amountCents: number;
  issuedAt: string;
  dueDate: string;
  status: "Due" | "Paid" | "Overdue" | "Void";
};

const tone = { Due: "accent", Overdue: "danger", Paid: "success", Void: "neutral" } as const;
type Filter = "all" | "unpaid" | "paid";

export function InvoiceList({ invoices, payments }: { invoices: InvoiceRow[]; payments: boolean }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoices.filter((i) => {
      if (filter === "unpaid" && i.status !== "Due" && i.status !== "Overdue") return false;
      if (filter === "paid" && i.status !== "Paid") return false;
      return !q || i.number.toLowerCase().includes(q) || i.description.toLowerCase().includes(q);
    });
  }, [invoices, query, filter]);

  async function pay(id: number) {
    const res = await fetch(`/api/invoices/${id}/checkout`, { method: "POST" });
    const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (body.url) window.location.assign(body.url);
    else toast.error(body.error ?? "Payment couldn't start. Try again.");
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-64">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search invoices"
            aria-label="Search invoices"
            className={`${inputClass} h-10 py-0 pl-10`}
          />
        </div>
        <div role="group" aria-label="Show" className="flex gap-1.5">
          {(
            [
              ["all", "All"],
              ["unpaid", "To pay"],
              ["paid", "Paid"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={cn(
                "h-9 rounded-full px-3.5 text-sm font-medium transition-colors",
                filter === value ? "bg-fg text-canvas" : "border border-line text-muted hover:text-fg",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="py-8 text-base text-muted">No invoices match. Clear the search or filter.</p>
      ) : (
        <div className="overflow-hidden rounded-card border border-line bg-surface">
          <table className="w-full text-left text-base">
            <caption className="sr-only">Invoices</caption>
            <thead className="border-b border-line text-sm text-muted max-md:hidden">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">
                  Invoice
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Due
                </th>
                <th scope="col" className="px-5 py-3 text-right font-medium">
                  Amount
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Status
                </th>
                <th scope="col" className="px-5 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shown.map((i) => (
                <tr key={i.id} className="max-md:grid max-md:grid-cols-2 max-md:gap-1 max-md:px-5 max-md:py-4">
                  <td className="md:px-5 md:py-4">
                    <p className="nums font-medium">{i.number}</p>
                    <p className="line-clamp-1 text-sm text-muted">{i.description}</p>
                  </td>
                  <td className="nums text-muted max-md:text-right max-md:text-sm md:px-5 md:py-4">
                    <span className="md:hidden">Due </span>
                    {formatDay(i.dueDate)}
                  </td>
                  <td className="nums font-medium md:px-5 md:py-4 md:text-right">{formatUsd(i.amountCents)}</td>
                  <td className="max-md:text-right md:px-5 md:py-4">
                    <Pill tone={tone[i.status]}>{i.status}</Pill>
                  </td>
                  <td className="max-md:col-span-2 max-md:mt-2 md:px-5 md:py-4">
                    <div className="flex items-center gap-2 md:justify-end">
                      {payments && (i.status === "Due" || i.status === "Overdue") && (
                        <button
                          type="button"
                          onClick={() => pay(i.id)}
                          className="inline-flex h-9 items-center rounded-full bg-accent px-4 text-sm font-medium text-on-accent hover:bg-accent-hover"
                        >
                          Pay now
                        </button>
                      )}
                      <a
                        href={`/dashboard/invoices/${i.id}/pdf`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line-strong px-3.5 text-sm font-medium hover:border-fg hover:bg-raised"
                      >
                        <Download aria-hidden className="size-4" />
                        PDF<span className="sr-only"> of {i.number}</span>
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
