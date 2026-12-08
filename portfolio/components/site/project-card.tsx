import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import type { Project } from "@/lib/db/schema";

export function coverTransitionName(slug: string) {
  return `cover-${slug}`;
}

/** The project's cover inside a screen frame. Shares its transition name with the case-study hero. */
export function ProjectCover({
  project,
  sizes,
  priority = false,
}: {
  project: Pick<Project, "slug" | "title" | "coverImage">;
  sizes: string;
  priority?: boolean;
}) {
  return (
    <ViewTransition name={coverTransitionName(project.slug)} share="cover-morph" default="none">
      <div className="relative aspect-[16/10] overflow-hidden rounded-screen border border-steel-light bg-steel-light">
        {project.coverImage ? (
          <Image
            src={project.coverImage}
            alt={`Screenshot of ${project.title}`}
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover object-top"
          />
        ) : (
          <div className="type-heading absolute inset-0 grid place-items-center p-6 text-center text-2xl text-slate">
            {project.title}
          </div>
        )}
      </div>
    </ViewTransition>
  );
}

export function ProjectCard({
  project,
  size = "md",
  headingLevel = 3,
  priority = false,
}: {
  project: Project;
  size?: "md" | "lg";
  headingLevel?: 2 | 3;
  priority?: boolean;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="group relative rounded-screen has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-8 has-[:focus-visible]:outline-ink">
      <div className="transition-transform duration-300 ease-out group-hover:-translate-y-1">
        <ProjectCover
          project={project}
          priority={priority}
          sizes={size === "lg" ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 40vw, 100vw"}
        />
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <Heading className={`type-heading ${size === "lg" ? "text-3xl" : "text-2xl"}`}>
          <Link
            href={`/work/${project.slug}`}
            prefetch
            className="group-has-[:focus-visible]:underline after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {project.title}
          </Link>
        </Heading>
        <p className="shrink-0 text-sm font-semibold text-slate">{project.category}</p>
      </div>
      <p className="measure mt-1.5 text-base text-slate">{project.summary}</p>
      <p className="mt-3 inline-block text-base font-semibold underline decoration-2 underline-offset-4 group-hover:decoration-signal-deep">
        View project
      </p>
    </article>
  );
}
