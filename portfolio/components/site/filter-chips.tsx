"use client";

import { motion, useReducedMotion } from "motion/react";
import { instant, spring } from "@/lib/motion";

/** A row of toggle buttons for filtering a grid. The selected pill slides between options. */
export function FilterChips({
  label,
  options,
  active,
  onChange,
  pillId,
}: {
  label: string;
  options: { value: string; count: number }[];
  active: string;
  onChange: (value: string) => void;
  /** Unique per page, so two filter rows don't share a pill. */
  pillId: string;
}) {
  const reduce = useReducedMotion();
  const transition = reduce ? instant : spring;
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(({ value, count }) => {
        const selected = value === active;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(value)}
            className={`relative rounded-full border px-4 py-2 text-base transition-[transform,border-color,color] duration-150 active:scale-95 ${selected ? "border-transparent text-on-accent" : "border-line text-fg hover:border-line-strong"}`}
          >
            {selected && (
              <motion.span
                layoutId={pillId}
                className="absolute inset-0 rounded-full bg-accent"
                transition={transition}
              />
            )}
            <span className="relative">
              {value} <span className={`nums ${selected ? "text-on-accent" : "text-muted"}`}>{count}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
