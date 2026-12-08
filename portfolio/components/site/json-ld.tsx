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

export function personAndBusinessJsonLd(): Record<string, Json> {
  const sameAs = (Object.values(site.social) as string[]).filter((v) => v && v !== "https://github.com/");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${site.url}/#person`,
        name: site.name,
        jobTitle: site.role,
        url: site.url,
        ...(site.publicEmail ? { email: `mailto:${site.publicEmail}` } : {}),
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        "@type": "ProfessionalService",
        "@id": `${site.url}/#business`,
        name: `${site.name}, web development`,
        description: site.description,
        url: site.url,
        founder: { "@id": `${site.url}/#person` },
        serviceType: [
          "Website design and development",
          "Web app development",
          "Online booking systems",
          "Online shops",
        ],
        areaServed: "Worldwide",
      },
    ],
  };
}
