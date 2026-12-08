import Link from "next/link";
import type { ReactNode } from "react";
import type { InquiryStatus } from "@/lib/db/schema";

export const adminInput =
  "w-full rounded-control border-2 border-steel bg-paper px-3 py-2.5 text-base text-ink hover:border-slate focus-visible:border-ink aria-[invalid=true]:border-danger";

export function AdminPageHeader({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-steel-light pb-6">
      <div>
        <h1 className="type-display text-4xl md:text-5xl">{title}</h1>
        {children && <div className="mt-2 text-base text-slate">{children}</div>}
      </div>
      {action}
    </div>
  );
}

export function Flash({ saved, deleted }: { saved?: string; deleted?: string }) {
  if (!saved && !deleted) return null;
  return (
    <p
      role="status"
      className={`mb-6 rounded-control border-l-4 bg-paper px-4 py-3 text-base ${saved ? "border-awning" : "border-slate"}`}
    >
      {saved ? (
        <>
          Saved <strong>{saved}</strong>. The public site is updated.
        </>
      ) : (
        <>
          Deleted <strong>{deleted}</strong>.
        </>
      )}
    </p>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="rounded-screen border-2 border-dashed border-steel p-8">
      <p className="type-heading text-2xl">{title}</p>
      <p className="mt-2 max-w-prose text-base text-slate">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

const statusStyles: Record<InquiryStatus, string> = {
  new: "bg-signal text-ink",
  contacted: "bg-ink text-paper",
  won: "bg-awning text-paper",
  lost: "bg-steel-light text-slate",
};

export const statusLabels: Record<InquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  won: "Won",
  lost: "Lost",
};

export function StatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-sm font-semibold ${statusStyles[status]}`}>
      {statusLabels[status]}
    </span>
  );
}

export function NoDatabase() {
  return (
    <EmptyState
      title="No database connected"
      text="Admin needs a database. Set DATABASE_URL in .env.local (or in Vercel), run npm run db:migrate, then reload this page."
    />
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="mb-4 inline-block text-base font-semibold text-slate hover:text-ink">
      <span aria-hidden>‹ </span>
      {children}
    </Link>
  );
}

export function FieldShell({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-base font-semibold">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-0.5 text-sm text-slate">
          {hint}
        </p>
      )}
      <div className="mt-1.5">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/** aria props for a control inside FieldShell. */
export function fieldAria(id: string, opts: { hasHint?: boolean; error?: string }) {
  const ids = [opts.hasHint && `${id}-hint`, opts.error && `${id}-error`].filter(Boolean).join(" ");
  return { id, "aria-invalid": Boolean(opts.error), "aria-describedby": ids || undefined };
}
