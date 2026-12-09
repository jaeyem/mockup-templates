"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { duration, instant, spring } from "@/lib/motion";
import { useMemo, useState } from "react";
import { FilterChips } from "@/components/site/filter-chips";
import { ProjectCard } from "@/components/site/project-card";
import { ButtonLink } from "@/components/ui/button";
import type { Project } from "@/lib/db/schema";

const ALL = "All";

/** Filterable project grid. Changing the filter re-flows the grid with a layout animation. */
export function WorkGrid({ projects }: { projects: Project[] }) {
  const reduce = useReducedMotion();
  const categories = useMemo(() => [ALL, ...Array.from(new Set(projects.map((p) => p.category)))], [projects]);
  const [active, setActive] = useState(ALL);
  const visible = active === ALL ? projects : projects.filter((p) => p.category === active);

  if (projects.length === 0) {
    return (
      <div className="rounded-screen border-2 border-dashed border-steel p-10">
        <p className="type-heading text-2xl">Projects are on their way.</p>
        <p className="mt-2 text-slate">
          In the meantime, tell us about your business and we&apos;ll show you similar work on a call.
        </p>
        <ButtonLink href="/contact" className="mt-6">
          Get a free quote
        </ButtonLink>
      </div>
    );
  }

  const layoutTransition = reduce ? instant : spring;

  return (
    <LayoutGroup>
      {categories.length > 2 && (
        <FilterChips
          label="Filter projects by type"
          pillId="work-filter-pill"
          active={active}
          onChange={setActive}
          options={categories.map((c) => ({
            value: c,
            count: c === ALL ? projects.length : projects.filter((p) => p.category === c).length,
          }))}
        />
      )}

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "project" : "projects"}
        {active === ALL ? "" : ` in ${active}`}
      </p>

      <motion.ul layout className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((project) => (
            <motion.li
              key={project.id}
              layout
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={reduce ? instant : { duration: duration.base, layout: layoutTransition }}
            >
              <ProjectCard project={project} headingLevel={2} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </LayoutGroup>
  );
}
