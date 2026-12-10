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
  getTeam,
  getVisibleTestimonials,
} from "@/lib/db/queries";
import { topBlur } from "@/lib/blur";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${site.name}: ${site.role.toLowerCase()}` },
  alternates: { canonical: "/" },
};

/** The home carousel shows up to this many templates; the rest are on /templates. */
const CAROUSEL_LIMIT = 8;

export default async function HomePage() {
  const [projects, featured, templates, services, pricing, faqs, settings, testimonials, members] = await Promise.all([
    getPublishedProjects(),
    getFeaturedProjects(4),
    getPublishedTemplates(),
    getServices(),
    getPricing(),
    getFaqs(),
    getSettings(),
    getVisibleTestimonials(),
    getTeam(),
  ]);
  const team = await Promise.all(members.map(async (m) => ({ ...m, blur: await topBlur(m.photo, 0.8) })));

  // Blurred tops of the screenshots, shown in each frame until the real image loads.
  const carousel = await Promise.all(
    templates.slice(0, CAROUSEL_LIMIT).map(async (t) => ({
      ...t,
      blur: await topBlur(t.previewImage, 1.6),
      mobileBlur: await topBlur(t.mobilePreviewImage, 0.45),
    })),
  );

  // The strip shows real client project covers first (once there are any), then template screenshots.
  const covers = projects.filter((p) => p.coverImage).map((p) => ({ src: p.coverImage!, alt: p.title }));
  const marquee: MarqueeItem[] = [
    ...covers,
    ...templates.slice(0, Math.max(6, 12 - covers.length)).map((t) => ({ src: t.previewImage, alt: t.name })),
  ];

  return (
    <PageTransition>
      <JsonLd data={businessJsonLd(settings, pricing)} />
      {faqs.length > 0 && <JsonLd data={faqJsonLd(faqs)} />}

      <Hero testimonials={testimonials} hasProjects={projects.length > 0} />
      <WorkMarquee items={marquee} />
      <TemplateCarousel templates={carousel} totalCount={templates.length} />
      <Statement />
      <IntroColumns />
      <SelectedWork projects={featured} total={projects.length} />
      <Testimonials items={testimonials} />
      <ServicesList services={services} />
      <Pricing packages={pricing} />
      <Process />
      <AboutTeaser team={team} />
      <FaqSection faqs={faqs} />
      <ClosingCta email={settings.contactEmail} />
    </PageTransition>
  );
}
