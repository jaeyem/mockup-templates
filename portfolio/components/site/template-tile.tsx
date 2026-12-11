import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Template } from "@/lib/db/schema";
import { previewTarget } from "@/lib/previews";
import { Money } from "@/components/site/region";
import { SaveTemplateButton } from "@/components/site/save-template-button";

/**
 * A template in a browser frame (the top of its full-page screenshot), with name, trade and price.
 * The whole card opens the template's page; "Live preview" and the save heart sit above that link.
 */
export function TemplateTile({ template, headingLevel = 2 }: { template: Template; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const preview = previewTarget(template);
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
          <SaveTemplateButton templateId={template.id} name={template.name} className="absolute top-3 right-3 z-10" />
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
          <Money usd={template.startingPrice} />
        </p>
      </div>
      <div className="mt-1 flex items-baseline justify-between gap-4">
        <p className="text-base text-muted">{template.businessType}</p>
        {preview.kind === "missing" ? (
          <span className="shrink-0 text-sm text-muted">Preview coming soon</span>
        ) : (
          <Link
            href={preview.href}
            aria-label={`Live preview of ${template.name}${preview.kind === "external" ? " (opens in a new tab)" : ""}`}
            {...(preview.kind === "external" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="relative z-10 -my-2.5 inline-flex shrink-0 items-center gap-1 py-2.5 text-base font-medium underline decoration-line-strong underline-offset-[6px] transition-colors hover:decoration-accent"
          >
            Live preview
            {preview.kind === "external" && <ArrowUpRight aria-hidden strokeWidth={2} className="size-4" />}
          </Link>
        )}
      </div>
    </article>
  );
}
