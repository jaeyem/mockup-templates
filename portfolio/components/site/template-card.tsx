import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { templateName, thumbUrl, type SiteTemplate } from "@/lib/templates";

/** A screen-shaped frame: a thin navy browser bar over the content. No shadow, no card box. */
export function ScreenFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-screen border-2 border-frame bg-frame ${className}`}>
      <div className="flex gap-1.5 px-3 py-2" aria-hidden>
        <span className="size-2 rounded-full bg-frame-dot" />
        <span className="size-2 rounded-full bg-frame-dot" />
        <span className="size-2 rounded-full bg-frame-dot" />
      </div>
      {children}
    </div>
  );
}

export function TemplateCard({
  template,
  headingLevel = 3,
  sizes = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw",
  showDescription = true,
}: {
  template: SiteTemplate;
  headingLevel?: 2 | 3;
  sizes?: string;
  showDescription?: boolean;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const name = templateName(template);
  return (
    <article className="group relative rounded-screen has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-8 has-[:focus-visible]:outline-ink">
      <ScreenFrame className="transition-transform duration-300 ease-out group-hover:-translate-y-1">
        <div className="relative aspect-[16/10] bg-paper">
          <Image
            src={thumbUrl(template.slug)}
            alt={`First screen of the ${name} template`}
            fill
            sizes={sizes}
            className="object-cover object-top"
          />
        </div>
      </ScreenFrame>
      <Heading className="type-heading mt-4 text-2xl">
        <Link
          href={`/templates/${template.slug}`}
          prefetch
          className="group-has-[:focus-visible]:underline after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
        >
          {name}
        </Link>
      </Heading>
      {showDescription && <p className="measure mt-1.5 text-base text-slate">{template.description}</p>}
    </article>
  );
}
