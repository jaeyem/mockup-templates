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

export function businessJsonLd(): Record<string, Json> {
  const sameAs = (Object.values(site.social) as string[]).filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${site.url}/#business`,
    name: site.name,
    description: site.description,
    url: site.url,
    logo: `${site.url}/icon.svg`,
    ...(site.publicEmail ? { email: site.publicEmail } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    serviceType: ["Website design and development", "Website templates", "Online booking systems", "Online shops"],
    areaServed: "Worldwide",
  };
}
