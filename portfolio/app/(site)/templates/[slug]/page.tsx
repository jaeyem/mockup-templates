import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Image from "next/image";
import { ArrowLeft, Check } from "lucide-react";
import { PageTransition } from "@/components/motion/page-transition";
import { LivePreviewLink } from "@/components/site/live-preview-link";
import { RecentlyViewed, RecordTemplateView } from "@/components/site/recently-viewed";
import { SaveTemplateButton } from "@/components/site/save-template-button";
import { ShareButton } from "@/components/site/share-button";
import { TemplatePreview } from "@/components/site/template-preview";
import { TemplateTile } from "@/components/site/template-tile";
import { ButtonLink } from "@/components/ui/button";
import { getPublishedTemplate, getPublishedTemplates } from "@/lib/db/queries";
import { previewTarget } from "@/lib/previews";
import { ConvertedNote, Money } from "@/components/site/region";

const EMPTY_SLUG = "__none__";

export async function generateStaticParams() {
  const templates = await getPublishedTemplates();
  if (templates.length === 0) return [{ slug: EMPTY_SLUG }];
  return templates.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/templates/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const template = await getPublishedTemplate(slug);
  if (!template) return { title: "Template not found" };
  return {
    title: `${template.name}: ${template.businessType.toLowerCase()} website template`,
    description: template.description,
    alternates: { canonical: `/templates/${template.slug}` },
  };
}

export default function TemplatePage({ params }: PageProps<"/templates/[slug]">) {
  return (
    <PageTransition>
      <Suspense fallback={<TemplateSkeleton />}>
        <TemplateDetail params={params} />
      </Suspense>
    </PageTransition>
  );
}

/** Shaped like the real page: back link, title and price, then the preview frame. At least a screen tall. */
function TemplateSkeleton() {
  return (
    <div className="container-page min-h-svh pt-10 pb-16 md:pt-14" aria-busy="true" aria-label="Loading template">
      <div className="h-5 w-28 rounded-full bg-surface" />
      <div className="mt-10 h-5 w-24 rounded-full bg-surface" />
      <div className="mt-4 h-20 w-2/3 rounded-field bg-surface" />
      <div className="mt-12 h-[min(78dvh,52rem)] rounded-card bg-surface" />
    </div>
  );
}

async function TemplateDetail({ params }: { params: PageProps<"/templates/[slug]">["params"] }) {
  const { slug } = await params;
  if (slug === EMPTY_SLUG) notFound();
  const [template, all] = await Promise.all([getPublishedTemplate(slug), getPublishedTemplates()]);
  if (!template) notFound();

  const sameType = all.filter((t) => t.businessType === template.businessType && t.id !== template.id);
  const others = (sameType.length ? sameType : all.filter((t) => t.id !== template.id)).slice(0, 3);
  const preview = previewTarget(template);

  return (
    <>
      <RecordTemplateView id={template.id} />
      <section className="container-page pt-10 pb-[var(--section)] md:pt-14">
        <Link
          href="/templates"
          className="inline-flex items-center gap-2 py-1 text-base text-muted transition-colors hover:text-fg"
        >
          <ArrowLeft aria-hidden strokeWidth={2} className="size-4" />
          All templates
        </Link>

        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-muted">{template.businessType}</p>
            <h1 className="type-display mt-3 text-[clamp(3rem,1.6rem+6vw,7rem)]">{template.name}</h1>
            <p className="measure mt-6 text-lg text-muted md:text-xl">{template.description}</p>
          </div>
          <div className="lg:col-span-5 lg:justify-self-end">
            <p className="text-lg">
              <span className="text-muted">From </span>
              <Money usd={template.startingPrice} className="nums text-3xl font-medium" />
            </p>
            <ConvertedNote usd={template.startingPrice} className="nums mt-1 text-sm text-muted" />
            <p className="mt-3 text-base text-muted">Filled in with your details and put live in about two weeks.</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <ButtonLink href={`/contact?template=${template.slug}`} size="lg">
                Use this template
              </ButtonLink>
              <LivePreviewLink template={template} size="lg" />
            </div>
            <div className="mt-4 flex items-center gap-3">
              <SaveTemplateButton templateId={template.id} name={template.name} className="size-11" />
              <ShareButton title={`${template.name}, a website template for ${template.businessType.toLowerCase()}`} />
            </div>
          </div>
        </div>

        <div className="mt-14">
          {preview.kind === "internal" ? (
            <TemplatePreview src={preview.src} title={`Live preview of the ${template.name} template`} />
          ) : (
            // Not framed: an outside site may refuse to be shown in a frame, and a missing demo has nothing to show.
            <div className="relative h-[min(78dvh,52rem)] overflow-y-auto rounded-card border border-line bg-surface">
              <Image
                src={template.previewImage}
                alt={`Screenshot of the ${template.name} template`}
                width={1280}
                height={5600}
                sizes="(min-width: 1280px) 1200px, 100vw"
                className="h-auto w-full"
              />
            </div>
          )}
        </div>
        <p className="mt-4 text-base text-muted">
          {preview.kind === "internal"
            ? "A working preview with a made-up business. Buttons and forms don’t send anything."
            : "A screenshot of the template."}
        </p>

        {template.features.length > 0 && (
          <div className="mt-16 grid gap-8 border-t border-line pt-10 lg:grid-cols-12">
            <h2 className="type-heading text-3xl lg:col-span-4">What&apos;s in it</h2>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:col-span-8">
              {template.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <Check aria-hidden strokeWidth={2} className="mt-1.5 size-4 shrink-0 text-accent" />
                  {f}
                </li>
              ))}
              <li className="flex gap-3">
                <Check aria-hidden strokeWidth={2} className="mt-1.5 size-4 shrink-0 text-accent" />
                Your logo, colors, photos and wording
              </li>
              <li className="flex gap-3">
                <Check aria-hidden strokeWidth={2} className="mt-1.5 size-4 shrink-0 text-accent" />
                Your own domain, connected for you
              </li>
            </ul>
          </div>
        )}
      </section>

      <RecentlyViewed
        templates={all.map((t) => ({
          id: t.id,
          slug: t.slug,
          name: t.name,
          businessType: t.businessType,
          previewImage: t.previewImage,
        }))}
        excludeId={template.id}
        className="container-page pb-[var(--section)]"
      />

      {others.length > 0 && (
        <section aria-labelledby="others-heading" className="container-page pb-[var(--section)]">
          <h2 id="others-heading" className="type-heading text-4xl">
            {sameType.length ? `More for ${template.businessType.toLowerCase()}` : "More templates"}
          </h2>
          <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((t) => (
              <li key={t.id}>
                <TemplateTile template={t} headingLevel={3} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
