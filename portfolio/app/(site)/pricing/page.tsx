import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { ClosingCta } from "@/components/home/closing-cta";
import { FaqSection } from "@/components/home/faq";
import { Pricing } from "@/components/home/pricing";
import { JsonLd, businessJsonLd, faqJsonLd } from "@/components/site/json-ld";
import { getFaqs, getPricing, getSettings } from "@/lib/db/queries";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple website prices: Starter $300, Business $650, custom web apps from $1,200, and an optional $25 a month care plan.",
  alternates: { canonical: "/pricing" },
};

export default async function PricingPage() {
  const [packages, faqs, settings] = await Promise.all([getPricing(), getFaqs(), getSettings()]);
  return (
    <PageTransition>
      <JsonLd data={businessJsonLd(settings, packages)} />
      {faqs.length > 0 && <JsonLd data={faqJsonLd(faqs)} />}
      <Pricing packages={packages} headingLevel={1} />
      <FaqSection faqs={faqs} />
      <ClosingCta email={settings.contactEmail} heading="Ready to get started?" />
    </PageTransition>
  );
}
