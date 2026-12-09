import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { FinalCta } from "@/components/site/final-cta";
import { PriceBoard } from "@/components/site/price-board";
import { ProcessSteps } from "@/components/site/process-steps";
import { TextLink } from "@/components/ui/button";
import { getServices } from "@/lib/db/queries";

export const metadata: Metadata = {
  title: "Services and prices",
  description:
    "Ready-made designs, business websites, online booking, online shops and custom web apps. What each one includes, how long it takes and what it costs.",
  alternates: { canonical: "/services" },
};

const included = [
  {
    title: "Works on every phone",
    text: "Most of your customers will see your site on a phone first, so that's where we start.",
  },
  {
    title: "Found on Google",
    text: "Your name, hours, location and services are set up so search engines can show them.",
  },
  {
    title: "Yours to keep",
    text: "You own the domain, the site and its content. No lock-in, no surprise fees.",
  },
  {
    title: "You can update it",
    text: "Change prices, photos and opening hours yourself. We'll show you how at handover.",
  },
];

export default async function ServicesPage() {
  const services = await getServices();
  return (
    <PageTransition>
      <section className="container-page pt-12 pb-16 md:pt-20 md:pb-20">
        <h1 className="type-display text-[clamp(3rem,8vw,5.5rem)]">Services and prices</h1>
        <p className="measure mt-4 text-lg text-slate md:text-xl">
          These are starting prices. After a short call you get a fixed quote, so you know the full cost before anything
          is built.
        </p>
        <TextLink href="/templates" className="mt-4">
          Browse the ready-made designs
        </TextLink>
      </section>

      <section aria-label="Packages" className="container-page pb-20 md:pb-28">
        <PriceBoard services={services} showFeatures headingLevel={2} />
      </section>

      <section aria-labelledby="included-heading" className="bg-concrete">
        <div className="container-page py-20 md:py-28">
          <h2 id="included-heading" className="type-display text-4xl md:text-5xl">
            Included with every project
          </h2>
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {included.map((item) => (
              <li key={item.title} className="border-t-2 border-ink pt-4">
                <h3 className="type-heading text-2xl">{item.title}</h3>
                <p className="mt-2 text-base text-slate">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="process-heading" className="container-page py-20 md:py-28">
        <h2 id="process-heading" className="type-display text-4xl md:text-5xl">
          How it works
        </h2>
        <div className="mt-12">
          <ProcessSteps />
        </div>
      </section>

      <FinalCta
        heading="Not sure which one you need?"
        text="Describe your business and what you'd like customers to be able to do. We'll recommend the simplest option that works."
      />
    </PageTransition>
  );
}
