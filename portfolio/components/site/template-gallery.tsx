"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { duration, instant, spring } from "@/lib/motion";
import { useState } from "react";
import { FilterChips } from "@/components/site/filter-chips";
import { TemplateCard } from "@/components/site/template-card";
import { siteTemplates, trades } from "@/lib/templates";

const ALL = "All trades";

/** All ready-made designs, filterable by trade. */
export function TemplateGallery() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState<string>(ALL);
  const visible = active === ALL ? siteTemplates : siteTemplates.filter((t) => t.trade === active);
  const layoutTransition = reduce ? instant : spring;

  return (
    <LayoutGroup>
      <FilterChips
        label="Filter designs by trade"
        pillId="template-filter-pill"
        active={active}
        onChange={setActive}
        options={[ALL, ...trades].map((value) => ({
          value,
          count: value === ALL ? siteTemplates.length : siteTemplates.filter((t) => t.trade === value).length,
        }))}
      />

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "design" : "designs"}
        {active === ALL ? "" : ` for ${active}`}
      </p>

      <motion.ul layout className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((t) => (
            <motion.li
              key={t.slug}
              layout
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={reduce ? instant : { duration: duration.base, layout: layoutTransition }}
            >
              <TemplateCard template={t} headingLevel={2} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </LayoutGroup>
  );
}
