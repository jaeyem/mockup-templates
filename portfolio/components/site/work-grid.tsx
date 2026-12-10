"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { FilterChips } from "@/components/site/filter-chips";
import { ButtonLink } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { ProjectCover } from "@/components/work/project-cover";
import type { Project } from "@/lib/db/schema";
import { duration, instant, spring } from "@/lib/motion";

const ALL = "All";

function ProjectTile({ project }: { project: Project }) {
  return (
    <article className="group relative">
      <div className="overflow-hidden rounded-card border border-line">
        <ProjectCover
          project={project}
          sizes="(min-width: 768px) 45vw, 100vw"
          className="transition-transform duration-600 ease-out group-hover:scale-[1.02]"
        />
      </div>
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <h2 className="type-heading text-2xl md:text-3xl">
          <Link href={`/work/${project.slug}`} prefetch className="after:absolute after:inset-0 after:content-['']">
            {project.title}
          </Link>
        </h2>
        <p className="shrink-0 text-sm text-muted">{project.category}</p>
      </div>
      <p className="measure mt-2 text-base text-muted">{project.summary}</p>
      {project.resultStat && <p className="mt-4 font-medium text-accent">{project.resultStat}</p>}
      {project.techStack.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Built with">
          {project.techStack.map((t) => (
            <li key={t}>
              <Tag>{t}</Tag>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

/** Filterable project grid. Changing the filter re-flows the grid with a layout animation. */
export function WorkGrid({ projects }: { projects: Project[] }) {
  const reduce = useReducedMotion();
  const categories = useMemo(() => [ALL, ...Array.from(new Set(projects.map((p) => p.category)))], [projects]);
  const [active, setActive] = useState(ALL);
  const visible = active === ALL ? projects : projects.filter((p) => p.category === active);

  if (projects.length === 0) {
    return (
      <div className="rounded-card border border-line bg-surface p-8 md:p-12">
        <h2 className="type-heading text-3xl">Until then, open a template</h2>
        <p className="measure mt-3 text-muted">
          Each template is a complete site you can click through on a phone or a laptop. Pick one and we make it yours,
          or tell us what you need and we build it from scratch.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/templates">Browse templates</ButtonLink>
          <ButtonLink href="/contact" variant="secondary">
            Start a project
          </ButtonLink>
        </div>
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

      <motion.ul layout className="mt-10 grid gap-x-8 gap-y-16 md:grid-cols-2">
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
              <ProjectTile project={project} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </LayoutGroup>
  );
}
