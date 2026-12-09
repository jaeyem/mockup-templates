import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { BeforeAfter } from "@/components/site/before-after";
import { FinalCta } from "@/components/site/final-cta";
import { HeroShutter } from "@/components/site/hero-shutter";
import { JsonLd, businessJsonLd } from "@/components/site/json-ld";
import { LiveryStripe } from "@/components/site/livery-stripe";
import { PriceBoard } from "@/components/site/price-board";
import { ProcessSteps } from "@/components/site/process-steps";
import { ProjectCard } from "@/components/site/project-card";
import { TemplateCard } from "@/components/site/template-card";
import { Testimonials } from "@/components/site/testimonials";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { getFeaturedProjects, getServices } from "@/lib/db/queries";
import { site } from "@/lib/site";
import { getTemplate, siteTemplates, type SiteTemplate } from "@/lib/templates";

export const metadata: Metadata = {
  title: { absolute: `${site.name}: websites for local businesses` },
  alternates: { canonical: "/" },
};

/** A mix of trades and looks for the home page. */
const pickedTemplates = ["plumbing-2", "roofing", "electrician", "landscaping-2"]
  .map(getTemplate)
  .filter((t): t is SiteTemplate => Boolean(t));

export default async function HomePage() {
  const [featured, services] = await Promise.all([getFeaturedProjects(4), getServices()]);

  return (
    <PageTransition>
      <JsonLd data={businessJsonLd()} />

      {/* Hero: the van panel */}
      <section className="on-dark relative overflow-hidden bg-fleet text-paper">
        <LiveryStripe />
        <div className="container-page relative grid items-center gap-10 pt-10 pb-24 md:pt-16 md:pb-32 lg:grid-cols-12 lg:gap-8 lg:pt-20">
          <div className="lg:col-span-5">
            <h1 className="type-display text-[clamp(3.5rem,10.5vw,6.25rem)]">Your business, open online.</h1>
            <p className="measure mt-6 text-lg text-fleet-pale md:text-xl">
              {site.name} builds websites for plumbers, roofers, cleaners and other local businesses that don&apos;t
              have one yet. Start from a ready-made design or get one built around how you work.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <ButtonLink href="/contact" size="lg">
                Get a free quote
              </ButtonLink>
              <TextLink href="/templates">Browse the designs</TextLink>
            </div>
          </div>
          <div className="lg:col-span-7">
            <HeroShutter />
          </div>
        </div>
      </section>

      <BeforeAfter />

      {/* Ready-made designs */}
      <section aria-labelledby="templates-heading" className="bg-concrete">
        <div className="container-page py-20 md:py-28">
          <div className="grid gap-6 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <h2 id="templates-heading" className="type-display text-4xl md:text-5xl">
                Start from a ready-made design
              </h2>
              <p className="measure mt-4 text-slate">
                {siteTemplates.length} designs made for local trades. Pick the one that feels like you, and we fill it
                in with your name, services and photos.
              </p>
            </div>
            <div className="md:col-span-5 md:justify-self-end">
              <TextLink href="/templates">Browse all {siteTemplates.length} designs</TextLink>
            </div>
          </div>
          <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {pickedTemplates.map((t) => (
              <li key={t.slug}>
                <TemplateCard
                  template={t}
                  showDescription={false}
                  sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 100vw"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Featured work */}
      {featured.length > 0 && (
        <section aria-labelledby="work-heading" className="container-page py-20 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="work-heading" className="type-display text-4xl md:text-5xl">
              Recent work
            </h2>
            <TextLink href="/work">See all projects</TextLink>
          </div>
          <div className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-12">
            {featured.map((project, i) => {
              const firstInRow = i % 2 === 0;
              const wide = Math.floor(i / 2) % 2 === 0 ? firstInRow : !firstInRow;
              return (
                <div key={project.id} className={wide ? "md:col-span-7" : "md:col-span-5 md:pt-16"}>
                  <ProjectCard project={project} size={wide ? "lg" : "md"} />
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Services */}
      <section aria-labelledby="services-heading" className="bg-concrete">
        <div className="container-page grid gap-10 py-20 md:grid-cols-12 md:py-28">
          <div className="md:col-span-4">
            <h2 id="services-heading" className="type-display text-4xl md:text-5xl">
              What it costs
            </h2>
            <p className="mt-4 text-base text-slate">
              Starting prices for the most common projects. Your quote is fixed before work begins, based on what you
              actually need.
            </p>
            <TextLink href="/services" className="mt-4">
              See what&apos;s included
            </TextLink>
          </div>
          <div className="md:col-span-8">
            <PriceBoard services={services} />
          </div>
        </div>
      </section>

      {/* Process */}
      <section aria-labelledby="process-heading" className="container-page py-20 md:py-28">
        <h2 id="process-heading" className="type-display text-4xl md:text-5xl">
          How it works
        </h2>
        <p className="measure mt-4 text-slate">From first message to a live site, usually in one to six weeks.</p>
        <div className="mt-12">
          <ProcessSteps />
        </div>
      </section>

      <Testimonials />

      <FinalCta />
    </PageTransition>
  );
}
