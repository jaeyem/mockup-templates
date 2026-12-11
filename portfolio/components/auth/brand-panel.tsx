import { getPublishedTemplates } from "@/lib/db/queries";
import { PreviewCycle } from "./preview-cycle";

/**
 * The right half of the auth pages on large screens: real templates scrolling slowly in a browser frame,
 * one after another. No testimonials until real ones exist.
 */
export async function BrandPanel() {
  const templates = (await getPublishedTemplates())
    .filter((t) => t.previewImage)
    .slice(0, 6)
    .map((t) => ({
      slug: t.slug,
      name: t.name,
      businessType: t.businessType,
      image: t.previewImage,
      accent: t.accentColor,
    }));

  return (
    <aside
      aria-label="Templates we've built"
      className="relative hidden overflow-hidden border-l border-line bg-surface lg:flex lg:flex-col lg:justify-center lg:px-[clamp(2.5rem,5vw,5rem)] lg:py-12"
    >
      <PreviewCycle templates={templates} />
      <p className="mt-10 max-w-[34ch] text-xl leading-snug text-fg">
        Your project in one place: the timeline, a preview as we build, files, messages and invoices.
      </p>
    </aside>
  );
}
