import Link from "next/link";
import { Tilt } from "@/components/motion/tilt";
import { ProjectCover } from "@/components/work/project-cover";
import { RevealImage } from "@/components/work/reveal-image";
import { buttonClasses } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import type { Project } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

/**
 * A case card: category, name, one-line result, tags, the key stat and a link on the left;
 * one large image on the right. On the home page the cards stack as you scroll. The card tilts slightly
 * toward the pointer, and its cover morphs into the case study's (see ProjectCover).
 */
export function CaseCard({ project, headingLevel = 3 }: { project: Project; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <Tilt>
      <article className="group relative grid overflow-hidden rounded-card border border-line bg-surface lg:grid-cols-12">
        <div className="flex flex-col p-6 md:p-10 lg:col-span-5">
          <p className="text-muted">{project.category}</p>
          <Heading className="type-heading mt-2 text-[clamp(2.25rem,1.6rem+2.6vw,3.75rem)]">{project.title}</Heading>
          <p className="mt-4 text-muted">{project.summary}</p>
          {project.techStack.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Built with">
              {project.techStack.map((t) => (
                <li key={t}>
                  <Tag>{t}</Tag>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-auto flex flex-wrap items-end justify-between gap-6 border-t border-line pt-6 max-lg:mt-8 lg:mt-10">
            {project.resultStat && (
              <p className="max-w-[16ch] text-xl leading-snug font-medium text-accent">{project.resultStat}</p>
            )}
            <Link
              href={`/work/${project.slug}`}
              prefetch
              className={cn(buttonClasses({ variant: "secondary" }), "after:absolute after:inset-0 after:content-['']")}
            >
              View case study<span className="sr-only">: {project.title}</span>
            </Link>
          </div>
        </div>
        <RevealImage className="relative p-3 max-lg:order-first lg:col-span-7 lg:p-3 lg:pl-0">
          <ProjectCover
            project={project}
            sizes="(min-width: 1024px) 700px, 100vw"
            className="h-full transition-transform duration-600 ease-out group-hover:scale-[1.015] lg:aspect-auto lg:min-h-[28rem]"
          />
        </RevealImage>
      </article>
    </Tilt>
  );
}
