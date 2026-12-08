"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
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
          In the meantime, tell me about your business and I&apos;ll show you similar work on a call.
        </p>
        <ButtonLink href="/contact" className="mt-6">
          Get a free quote
        </ButtonLink>
      </div>
    );
  }

  const layoutTransition = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 380, damping: 36 };

  return (
    <LayoutGroup>
      {categories.length > 2 && (
        <div role="group" aria-label="Filter projects by type" className="flex flex-wrap gap-2">
          {categories.map((c) => {
            const selected = c === active;
            const count = c === ALL ? projects.length : projects.filter((p) => p.category === c).length;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={selected}
                onClick={() => setActive(c)}
                className={`relative rounded-full border px-4 py-2 text-base font-semibold transition-transform active:scale-95 ${selected ? "border-ink text-paper" : "border-steel text-ink hover:border-ink"}`}
              >
                {selected && (
                  <motion.span
                    layoutId="work-filter-pill"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={layoutTransition}
                  />
                )}
                <span className="relative">
                  {c} <span className={selected ? "text-steel-light" : "text-slate"}>{count}</span>
                </span>
              </button>
            );
          })}
        </div>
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
              transition={reduce ? { duration: 0 } : { duration: 0.25, layout: layoutTransition }}
            >
              <ProjectCard project={project} headingLevel={2} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </LayoutGroup>
  );
}
