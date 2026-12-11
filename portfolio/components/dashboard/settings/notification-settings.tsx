"use client";

import { m } from "motion/react";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { updateNotificationPreferences } from "@/lib/actions/workspace";
import { cn } from "@/lib/utils";

type Prefs = { milestone: boolean; message: boolean; file: boolean; invoice: boolean; revision: boolean };

const rows: { key: keyof Prefs; label: string; detail: string }[] = [
  { key: "message", label: "New messages", detail: "When we reply in one of your project threads." },
  {
    key: "milestone",
    label: "Project progress",
    detail: "When your project moves to a new stage or gets a staging link.",
  },
  { key: "file", label: "New files", detail: "When we share a deliverable with you." },
  { key: "revision", label: "Change requests", detail: "When a revision or support request is updated." },
  { key: "invoice", label: "Invoices", detail: "When an invoice is issued, due soon or paid." },
];

/** Each switch saves on its own, straight away. */
export function NotificationSettings({ initial }: { initial: Prefs }) {
  const [prefs, setOptimistic] = useOptimistic(initial, (state, change: Partial<Prefs>) => ({ ...state, ...change }));
  const [, startTransition] = useTransition();

  function toggle(key: keyof Prefs) {
    const next = { ...prefs, [key]: !prefs[key] };
    startTransition(async () => {
      setOptimistic({ [key]: next[key] });
      const result = await updateNotificationPreferences(next);
      if (!result.ok) toast.error(result.message);
    });
  }

  return (
    <ul className="-my-2 divide-y divide-line">
      {rows.map((row) => {
        const id = `notify-${row.key}`;
        const on = prefs[row.key];
        return (
          <li key={row.key} className="flex items-center justify-between gap-6 py-4">
            <div>
              <p id={`${id}-label`} className="text-base font-medium">
                {row.label}
              </p>
              <p id={`${id}-detail`} className="text-sm text-muted">
                {row.detail}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={on}
              aria-labelledby={`${id}-label`}
              aria-describedby={`${id}-detail`}
              onClick={() => toggle(row.key)}
              className={cn(
                "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-200",
                on ? "bg-accent" : "bg-line-strong",
              )}
            >
              <m.span
                aria-hidden
                className="size-5 rounded-full bg-fg shadow-sm"
                initial={false}
                animate={{ x: on ? 20 : 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 34 }}
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
