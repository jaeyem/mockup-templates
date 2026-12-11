import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { ClosingCta } from "@/components/home/closing-cta";
import { PageIntro } from "@/components/site/page-intro";
import { RecentlyViewed } from "@/components/site/recently-viewed";
import { TemplateGallery } from "@/components/site/template-gallery";
import { getPublishedTemplates, getSettings } from "@/lib/db/queries";
import { formatPrice } from "@/lib/site";

export const metadata: Metadata = {
  title: "Website templates",
  description:
    "Ready-made website templates for local businesses. Pick one, and we fill it with your name, photos and services and put it live.",
  alternates: { canonical: "/templates" },
};

export default async function TemplatesPage() {
  const [templates, settings] = await Promise.all([getPublishedTemplates(), getSettings()]);
  const from = templates.length ? Math.min(...templates.map((t) => t.startingPrice)) : null;
  return (
    <PageTransition>
      <PageIntro title="Templates">
        {templates.length} ready-made designs. Pick the one that feels like your business, and we fill it in with your
        name, services and photos{from != null ? `, from ${formatPrice(from)}` : ""}.
      </PageIntro>
      <RecentlyViewed
        templates={templates.map((t) => ({
          id: t.id,
          slug: t.slug,
          name: t.name,
          businessType: t.businessType,
          previewImage: t.previewImage,
        }))}
        className="container-page pb-12"
      />
      <section aria-label="All templates" className="container-page pb-[var(--section)]">
        <TemplateGallery templates={templates} />
      </section>
      <ClosingCta
        email={settings.contactEmail}
        heading="Don't see your kind of business?"
        text="We adapt any template to your trade, or design one from scratch. Tell us what you do."
      />
    </PageTransition>
  );
}
