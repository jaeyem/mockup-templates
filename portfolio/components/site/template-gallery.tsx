"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { FilterChips } from "@/components/site/filter-chips";
import { TemplateTile } from "@/components/site/template-tile";
import type { Template } from "@/lib/db/schema";
import { duration, instant, spring } from "@/lib/motion";

const ALL = "All";

/** Every template, filterable by type of business. */
export function TemplateGallery({ templates }: { templates: Template[] }) {
  const reduce = useReducedMotion();
  const types = useMemo(() => [ALL, ...Array.from(new Set(templates.map((t) => t.businessType)))], [templates]);
  const [active, setActive] = useState(ALL);
  const visible = active === ALL ? templates : templates.filter((t) => t.businessType === active);
  const layoutTransition = reduce ? instant : spring;

  return (
    <LayoutGroup>
      {types.length > 2 && (
        <FilterChips
          label="Filter templates by type of business"
          pillId="template-filter-pill"
          active={active}
          onChange={setActive}
          options={types.map((t) => ({
            value: t,
            count: t === ALL ? templates.length : templates.filter((x) => x.businessType === t).length,
          }))}
        />
      )}
      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "template" : "templates"}
        {active === ALL ? "" : ` for ${active}`}
      </p>
      <motion.ul layout className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((t) => (
            <motion.li
              key={t.id}
              layout
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={reduce ? instant : { duration: duration.base, layout: layoutTransition }}
            >
              <TemplateTile template={t} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </LayoutGroup>
  );
}
