import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { AboutTeaser } from "@/components/home/about-teaser";
import { ClosingCta } from "@/components/home/closing-cta";
import { FaqSection } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { IntroColumns } from "@/components/home/intro-columns";
import { Pricing } from "@/components/home/pricing";
import { Process } from "@/components/home/process";
import { SelectedWork } from "@/components/home/selected-work";
import { ServicesList } from "@/components/home/services-list";
import { Statement } from "@/components/home/statement";
import { TemplateCarousel } from "@/components/home/template-carousel";
import { WorkMarquee, type MarqueeItem } from "@/components/home/work-marquee";
import { JsonLd, businessJsonLd, faqJsonLd } from "@/components/site/json-ld";
import { Testimonials } from "@/components/site/testimonials";
import {
  getFaqs,
  getFeaturedProjects,
  getPricing,
  getPublishedProjects,
  getPublishedTemplates,
  getServices,
  getSettings,
  getTechCounts,
  getVisibleTestimonials,
} from "@/lib/db/queries";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${site.name}: ${site.role.toLowerCase()}` },
  alternates: { canonical: "/" },
};

/** The home carousel shows up to this many templates; the rest are on /templates. */
const CAROUSEL_LIMIT = 8;

export default async function HomePage() {
  const [projects, featured, templates, services, pricing, faqs, settings, tech, testimonials] = await Promise.all([
    getPublishedProjects(),
    getFeaturedProjects(4),
    getPublishedTemplates(),
    getServices(),
    getPricing(),
    getFaqs(),
    getSettings(),
    getTechCounts(),
    getVisibleTestimonials(),
  ]);

  // The strip mixes project covers with template screenshots: all of it is our work.
  const marquee: MarqueeItem[] = [
    ...projects.filter((p) => p.coverImage).map((p) => ({ src: p.coverImage!, alt: p.title })),
    ...templates.slice(0, 6).map((t) => ({ src: t.previewImage, alt: t.name })),
  ];

  return (
    <PageTransition>
      <JsonLd data={businessJsonLd(settings, pricing)} />
      {faqs.length > 0 && <JsonLd data={faqJsonLd(faqs)} />}

      <Hero testimonials={testimonials} />
      <WorkMarquee items={marquee} />
      <Statement tech={tech} />
      <IntroColumns />
      <TemplateCarousel templates={templates.slice(0, CAROUSEL_LIMIT)} totalCount={templates.length} />
      <SelectedWork projects={featured} total={projects.length} />
      <Testimonials items={testimonials} />
      <ServicesList services={services} />
      <Pricing packages={pricing} />
      <Process />
      <AboutTeaser />
      <FaqSection faqs={faqs} />
      <ClosingCta email={settings.contactEmail} />
    </PageTransition>
  );
}
