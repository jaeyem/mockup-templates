import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { BeforeAfter } from "@/components/site/before-after";
import { FinalCta } from "@/components/site/final-cta";
import { HeroShutter } from "@/components/site/hero-shutter";
import { JsonLd, personAndBusinessJsonLd } from "@/components/site/json-ld";
import { PriceBoard } from "@/components/site/price-board";
import { ProcessSteps } from "@/components/site/process-steps";
import { ProjectCard } from "@/components/site/project-card";
import { Testimonials } from "@/components/site/testimonials";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { getFeaturedProjects, getServices } from "@/lib/db/queries";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${site.name}: websites and web apps for businesses` },
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [featured, services] = await Promise.all([getFeaturedProjects(4), getServices()]);

  return (
    <PageTransition>
      <JsonLd data={personAndBusinessJsonLd()} />

      {/* Hero */}
      <section className="container-page grid items-center gap-10 pt-10 pb-16 md:grid-cols-12 md:gap-8 md:pt-16 md:pb-24 lg:pt-20">
        <div className="md:col-span-6 lg:col-span-5">
          <h1 className="type-display text-[clamp(3.25rem,10vw,6rem)]">Your business, open online.</h1>
          <p className="measure mt-6 text-lg text-slate md:text-xl">
            I build websites and web apps for cafés, shops, clinics and local services that don&apos;t have one yet.
            Customers find you, see what you offer, and book or buy without having to call.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <ButtonLink href="/contact" size="lg">
              Get a free quote
            </ButtonLink>
            <TextLink href="/work">See my work</TextLink>
          </div>
        </div>
        <div className="md:col-span-6 lg:col-span-7">
          <HeroShutter />
        </div>
      </section>

      <BeforeAfter />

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
      <section aria-labelledby="services-heading" className="bg-paper">
        <div className="container-page grid gap-10 py-20 md:grid-cols-12 md:py-28">
          <div className="md:col-span-4">
            <h2 id="services-heading" className="type-display text-4xl md:text-5xl">
              What I build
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
        <p className="measure mt-4 text-slate">From first message to a live site, usually in two to six weeks.</p>
        <div className="mt-12">
          <ProcessSteps />
        </div>
      </section>

      <Testimonials />

      <FinalCta />
    </PageTransition>
  );
}
