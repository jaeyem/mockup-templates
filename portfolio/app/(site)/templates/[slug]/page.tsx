import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageTransition } from "@/components/motion/page-transition";
import { TemplateCard } from "@/components/site/template-card";
import { TemplatePreview } from "@/components/site/template-preview";
import { ButtonLink } from "@/components/ui/button";
import { getTemplate, previewUrl, siteTemplates, templateName } from "@/lib/templates";

export function generateStaticParams() {
  return siteTemplates.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/templates/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const template = getTemplate(slug);
  if (!template) return { title: "Design not found" };
  return {
    title: `${templateName(template)}: website template`,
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

function TemplateSkeleton() {
  return (
    <div className="container-page pt-8 pb-16 md:pt-12" aria-busy="true" aria-label="Loading design">
      <div className="h-6 w-28 rounded bg-steel-light" />
      <div className="mt-8 h-16 w-2/3 rounded bg-steel-light" />
      <div className="mt-4 h-6 w-1/2 rounded bg-steel-light" />
      <div className="mt-10 h-[min(78dvh,52rem)] rounded-screen bg-steel-light" />
    </div>
  );
}

async function TemplateDetail({ params }: { params: PageProps<"/templates/[slug]">["params"] }) {
  const { slug } = await params;
  const template = getTemplate(slug);
  if (!template) notFound();

  const name = templateName(template);
  const others = siteTemplates.filter((t) => t.trade === template.trade && t.slug !== template.slug);

  const tradeLabel = template.trade === "HVAC" ? template.trade : template.trade.toLowerCase();

  return (
    <>
      <section className="container-page pt-8 pb-16 md:pt-12 md:pb-24">
        <Link href="/templates" className="text-base font-semibold text-slate hover:text-ink">
          <span aria-hidden>‹ </span>All designs
        </Link>
        <div className="mt-6 grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <h1 className="type-display text-[clamp(2.75rem,7vw,5rem)]">{name}</h1>
            <p className="measure mt-4 text-lg text-slate">{template.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 md:col-span-4 md:justify-end">
            <ButtonLink href={`/contact?template=${template.slug}`} size="lg">
              Use this design
            </ButtonLink>
            <a
              href={previewUrl(template.slug)}
              target="_blank"
              rel="noopener"
              className="text-base font-semibold underline decoration-2 underline-offset-4"
            >
              Open full screen<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>

        <div className="mt-10">
          <TemplatePreview src={previewUrl(template.slug)} title={`Live preview of the ${name} template`} />
        </div>
        <p className="mt-4 text-base text-slate">
          A working preview. Buttons and forms don&apos;t send anything, and text in brackets is where your details go.
        </p>
      </section>

      {others.length > 0 && (
        <section aria-labelledby="others-heading" className="bg-concrete">
          <div className="container-page grid gap-10 py-16 md:grid-cols-12 md:py-24">
            <div className="md:col-span-5">
              <h2 id="others-heading" className="type-display text-4xl md:text-5xl">
                The other {tradeLabel} design
              </h2>
              <p className="mt-4 text-base text-slate">
                Same trade, a different look. Compare them, or{" "}
                <Link href="/templates" className="font-semibold text-ink underline underline-offset-4">
                  browse every design
                </Link>
                .
              </p>
            </div>
            <div className="md:col-span-7">
              {others.map((t) => (
                <TemplateCard key={t.slug} template={t} sizes="(min-width: 768px) 55vw, 100vw" />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
