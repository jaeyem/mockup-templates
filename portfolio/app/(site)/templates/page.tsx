import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { FinalCta } from "@/components/site/final-cta";
import { TemplateGallery } from "@/components/site/template-gallery";
import { siteTemplates, trades } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Ready-made website designs",
  description: `${siteTemplates.length} ready-made website designs for plumbers, roofers, electricians, HVAC, cleaners, landscapers and auto repair shops. Pick one and we'll fill it in with your details and put it live.`,
  alternates: { canonical: "/templates" },
};

export default function TemplatesPage() {
  return (
    <PageTransition>
      <section className="container-page pt-12 pb-20 md:pt-20 md:pb-28">
        <h1 className="type-display text-[clamp(3rem,8vw,5.5rem)]">Ready-made designs</h1>
        <p className="measure mt-4 text-lg text-slate md:text-xl">
          {siteTemplates.length} designs for {trades.length} trades, each built to get the phone ringing. Pick one you
          like and we&apos;ll fill it in with your name, services, photos and reviews, then put it live.
        </p>
        <p className="measure mt-3 text-base text-slate">
          Text in brackets, like [BUSINESS NAME], shows where your details go.
        </p>
        <div className="mt-10">
          <TemplateGallery />
        </div>
      </section>
      <FinalCta
        heading="Don't see your trade?"
        text="Any of these designs can be adapted to another kind of business. Tell us what you do and we'll suggest the closest fit."
      />
    </PageTransition>
  );
}
