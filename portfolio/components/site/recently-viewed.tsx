"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import type { Template } from "@/lib/db/schema";
import {
  clearRecent,
  recentSnapshot,
  recordRecent,
  serverRecentSnapshot,
  subscribeRecent,
} from "@/lib/recent-templates";

/** Notes that this template was opened. Renders nothing. */
export function RecordTemplateView({ id }: { id: number }) {
  useEffect(() => recordRecent(id), [id]);
  return null;
}

type RecentTemplate = Pick<Template, "id" | "slug" | "name" | "businessType" | "previewImage">;

/**
 * A short row of the templates this visitor opened lately, so they can get back to one they liked.
 * Kept on this device only; hidden until there are at least two (one is just the page they came from).
 */
export function RecentlyViewed({
  templates,
  excludeId,
  className,
}: {
  templates: RecentTemplate[];
  excludeId?: number;
  className?: string;
}) {
  const ids = useSyncExternalStore(subscribeRecent, recentSnapshot, serverRecentSnapshot);
  const byId = new Map(templates.map((t) => [t.id, t]));
  const items = ids
    .filter((id) => id !== excludeId)
    .map((id) => byId.get(id))
    .filter((t): t is RecentTemplate => Boolean(t))
    .slice(0, 4);
  if (items.length < (excludeId ? 1 : 2)) return null;

  return (
    <section aria-labelledby="recent-heading" className={className}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="recent-heading" className="text-xl font-medium">
          You looked at these recently
        </h2>
        <button
          type="button"
          onClick={clearRecent}
          className="text-sm text-muted underline-offset-4 hover:text-fg hover:underline"
        >
          Clear
        </button>
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {items.map((t) => (
          <li key={t.id}>
            <Link
              href={`/templates/${t.slug}`}
              className="group flex items-center gap-3 rounded-field border border-line p-2 pr-3 transition-colors hover:border-line-strong"
            >
              <span className="relative aspect-[4/3] w-16 shrink-0 overflow-hidden rounded-[6px] bg-surface">
                <Image src={t.previewImage} alt="" fill sizes="64px" className="object-cover object-top" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-base font-medium group-hover:text-accent">{t.name}</span>
                <span className="block truncate text-sm text-muted">{t.businessType}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
