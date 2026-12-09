"use client";

import { motion, useReducedMotion } from "motion/react";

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
  const transition = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 380, damping: 36 };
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
            className={`relative rounded-full border-2 px-4 py-2 text-base font-semibold transition-transform active:scale-95 ${selected ? "border-ink text-paper" : "border-steel-light text-ink hover:border-ink"}`}
          >
            {selected && (
              <motion.span layoutId={pillId} className="absolute inset-0 rounded-full bg-ink" transition={transition} />
            )}
            <span className="relative">
              {value} <span className={selected ? "text-steel-light" : "text-slate"}>{count}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
