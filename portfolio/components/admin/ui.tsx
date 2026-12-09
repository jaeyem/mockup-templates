import Link from "next/link";
import type { ReactNode } from "react";
import type { InquiryStatus } from "@/lib/db/schema";

export const adminInput =
  "w-full rounded-field border border-line-strong bg-surface px-3.5 py-2.5 text-base text-fg placeholder:text-muted " +
  "transition-colors duration-150 hover:border-muted focus-visible:border-accent aria-[invalid=true]:border-danger";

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
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div>
        <h1 className="type-heading text-4xl font-semibold md:text-5xl">{title}</h1>
        {children && <div className="mt-2 text-base text-muted">{children}</div>}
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
      className={`mb-6 rounded-field border-l-4 bg-surface px-4 py-3 text-base ${saved ? "border-success" : "border-muted"}`}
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
    <div className="rounded-card border border-dashed border-line-strong p-8">
      <p className="text-2xl font-medium">{title}</p>
      <p className="mt-2 max-w-prose text-base text-muted">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

const statusStyles: Record<InquiryStatus, string> = {
  new: "bg-accent text-on-accent",
  contacted: "bg-fg text-canvas",
  won: "bg-success text-canvas",
  lost: "bg-raised text-muted",
};

export const statusLabels: Record<InquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  won: "Won",
  lost: "Lost",
};

export function StatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-sm font-medium ${statusStyles[status]}`}>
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
    <Link href={href} className="mb-4 inline-block text-base text-muted transition-colors duration-150 hover:text-fg">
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
      <label htmlFor={id} className="block text-base font-medium">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-0.5 text-sm text-muted">
          {hint}
        </p>
      )}
      <div className="mt-1.5">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-danger">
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

export type AdminListItem = { id: number; href: string; title: string; meta?: ReactNode; badge?: ReactNode };

/** The row list used by every content section: title links to the edit page, details sit to the right. */
export function AdminList({ items }: { items: AdminListItem[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3.5 sm:px-2">
          <Link href={item.href} className="min-w-0 flex-1 font-medium underline-offset-4 hover:underline">
            {item.title}
          </Link>
          {item.meta && <span className="text-sm text-muted">{item.meta}</span>}
          {item.badge}
        </li>
      ))}
    </ul>
  );
}

export function VisibilityBadge({
  on,
  onLabel = "Shown",
  offLabel = "Hidden",
}: {
  on: boolean;
  onLabel?: string;
  offLabel?: string;
}) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-sm font-medium ${on ? "bg-success text-canvas" : "bg-raised text-muted"}`}
    >
      {on ? onLabel : offLabel}
    </span>
  );
}
