"use client";

import { Check } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import { useEffect, useSyncExternalStore } from "react";
import { formatDay } from "@/lib/format";
import { cn } from "@/lib/utils";

export type TimelineStep = {
  stage: string;
  label: string;
  dueDate: string | null;
  completedAt: string | null;
  current: boolean;
};

const key = (projectId: number) => `sv-seen-stages-${projectId}`;
const noop = () => () => {};

function readSeen(projectId: number): string {
  try {
    return localStorage.getItem(key(projectId)) ?? "";
  } catch {
    return "";
  }
}

/**
 * Discover → Design → Build → Launch → Live. A step that's been completed since this device last looked gets
 * its check drawn in; the ones already seen just show it.
 */
export function Timeline({ projectId, steps }: { projectId: number; steps: TimelineStep[] }) {
  const reduce = useReducedMotion();
  const seenRaw = useSyncExternalStore(
    noop,
    () => readSeen(projectId),
    () => null,
  );
  const seen = seenRaw === null ? null : new Set(seenRaw.split(",").filter(Boolean));

  useEffect(() => {
    const done = steps.filter((s) => s.completedAt).map((s) => s.stage);
    try {
      localStorage.setItem(key(projectId), done.join(","));
    } catch {}
  }, [projectId, steps]);

  return (
    <ol className="grid gap-0 sm:grid-cols-5">
      {steps.map((s, i) => {
        const done = Boolean(s.completedAt);
        const fresh = done && seen !== null && !seen.has(s.stage) && !reduce;
        return (
          <li key={s.stage} className="relative flex gap-4 pb-6 sm:flex-col sm:gap-3 sm:pr-3 sm:pb-0">
            {/* The line to the next step */}
            {i < steps.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-8 left-[0.9375rem] h-[calc(100%-2rem)] w-px sm:top-[0.9375rem] sm:left-8 sm:h-px sm:w-[calc(100%-2rem)]",
                  done ? "bg-accent" : "bg-line",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 grid size-[1.875rem] shrink-0 place-items-center rounded-full border",
                done
                  ? "border-accent bg-accent text-on-accent"
                  : s.current
                    ? "border-accent bg-canvas text-accent"
                    : "border-line-strong bg-canvas text-muted",
              )}
            >
              {done ? (
                fresh ? (
                  <m.svg
                    viewBox="0 0 24 24"
                    className="size-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={3}
                    aria-hidden
                  >
                    <m.path
                      d="M5 12.5l4.5 4.5L19 7.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.5, delay: 0.25 + i * 0.12 }}
                    />
                  </m.svg>
                ) : (
                  <Check aria-hidden strokeWidth={3} className="size-4" />
                )
              ) : s.current ? (
                <span aria-hidden className="size-2 rounded-full bg-accent" />
              ) : (
                <span aria-hidden className="nums text-xs">
                  {i + 1}
                </span>
              )}
            </span>
            <div className="min-w-0 pt-0.5 sm:pt-0">
              <p className={cn("font-medium", !done && !s.current && "text-muted")}>
                {s.label}
                <span className="sr-only">{done ? ", done" : s.current ? ", in progress" : ", coming up"}</span>
              </p>
              <p className="nums text-sm text-muted">
                {done
                  ? `Done ${formatDay(s.completedAt!.slice(0, 10), { year: undefined })}`
                  : s.dueDate
                    ? `Planned ${formatDay(s.dueDate, { year: undefined })}`
                    : s.current
                      ? "In progress"
                      : "To be scheduled"}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
