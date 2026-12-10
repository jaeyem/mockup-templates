import type { Faq, PricingPackage, SiteSettings, TeamMember } from "@/lib/db/schema";
import { site } from "@/lib/site";

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

export function JsonLd({ data }: { data: Record<string, Json> }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped cannot break out of the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

function offer(p: PricingPackage): Record<string, Json> {
  return {
    "@type": "Offer",
    name: p.name,
    description: [p.summary, ...p.features].filter(Boolean).join(". "),
    priceCurrency: "USD",
    ...(p.billing === "monthly"
      ? {
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: p.priceUsd,
            priceCurrency: "USD",
            unitCode: "MON",
          },
        }
      : p.isFromPrice
        ? { priceSpecification: { "@type": "PriceSpecification", minPrice: p.priceUsd, priceCurrency: "USD" } }
        : { price: p.priceUsd }),
    url: `${site.url}/pricing`,
  };
}

/** The studio as a ProfessionalService, with the pricing packages as offers when given. */
export function businessJsonLd(settings: SiteSettings, packages: PricingPackage[] = []): Record<string, Json> {
  const sameAs = Object.values(settings.socials).filter((v): v is string => Boolean(v));
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${site.url}/#business`,
    name: site.name,
    description: site.description,
    url: site.url,
    logo: `${site.url}/icon.svg`,
    image: `${site.url}/opengraph-image`,
    ...(settings.contactEmail ? { email: settings.contactEmail } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    serviceType: ["Website design and development", "Website templates", "Web applications", "Online booking"],
    areaServed: [
      { "@type": "Country", name: "United States" },
      { "@type": "Country", name: "Australia" },
    ],
    ...(packages.length
      ? {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "Website packages",
            itemListElement: packages.map(offer),
          },
        }
      : {}),
  };
}

/** The about page: the studio and the people in it. */
export function aboutJsonLd(team: TeamMember[]): Record<string, Json> {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    url: `${site.url}/about`,
    about: {
      "@type": "Organization",
      "@id": `${site.url}/#business`,
      name: site.name,
      url: site.url,
      founder: team.map((m) => ({
        "@type": "Person",
        name: m.name,
        jobTitle: m.role,
        ...(m.photo ? { image: m.photo.startsWith("/") ? `${site.url}${m.photo}` : m.photo } : {}),
        worksFor: { "@id": `${site.url}/#business` },
      })),
    },
  };
}

export function faqJsonLd(faqs: Faq[]): Record<string, Json> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}
