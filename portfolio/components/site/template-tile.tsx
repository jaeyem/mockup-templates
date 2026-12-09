import Image from "next/image";
import Link from "next/link";
import type { Template } from "@/lib/db/schema";
import { formatPrice } from "@/lib/site";

/** A template in a browser frame (the top of its full-page screenshot), with name, trade and price. */
export function TemplateTile({ template, headingLevel = 2 }: { template: Template; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="group relative">
      <div className="overflow-hidden rounded-card border border-line bg-surface">
        <div className="flex gap-1.5 border-b border-line px-3 py-2.5" aria-hidden>
          <span className="size-2 rounded-full bg-line-strong" />
          <span className="size-2 rounded-full bg-line-strong" />
          <span className="size-2 rounded-full bg-line-strong" />
        </div>
        <div className="relative aspect-[16/10] overflow-hidden">
          <Image
            src={template.previewImage}
            alt={`The ${template.name} template`}
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 100vw"
            className="object-cover object-top transition-transform duration-600 ease-out group-hover:scale-[1.03]"
          />
        </div>
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <Heading className="text-xl font-medium">
          <Link href={`/templates/${template.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {template.name}
          </Link>
        </Heading>
        <p className="nums shrink-0 text-base">
          <span className="text-muted">From </span>
          {formatPrice(template.startingPrice)}
        </p>
      </div>
      <p className="mt-1 text-base text-muted">{template.businessType}</p>
    </article>
  );
}
