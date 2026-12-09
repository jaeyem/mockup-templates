import Image from "next/image";
import { ViewTransition } from "react";
import type { Project } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

export function coverTransitionName(slug: string) {
  return `cover-${slug}`;
}

/**
 * The project's cover image. Shares its view-transition name with the case-study hero, so the
 * image morphs from the card into the page when a visitor opens the case study.
 */
export function ProjectCover({
  project,
  sizes,
  priority = false,
  className,
}: {
  project: Pick<Project, "slug" | "title" | "coverImage">;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <ViewTransition name={coverTransitionName(project.slug)} share="cover-morph" default="none">
      <div className={cn("relative aspect-[16/10] overflow-hidden rounded-card bg-surface", className)}>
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
          <div className="type-heading absolute inset-0 grid place-items-center p-6 text-center text-2xl text-muted">
            {project.title}
          </div>
        )}
      </div>
    </ViewTransition>
  );
}
