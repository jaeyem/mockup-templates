import { getPublishedTemplate } from "@/lib/db/queries";
import { ogCard, ogSize } from "@/lib/og";
import { formatPrice } from "@/lib/site";

export const alt = "Website template";
export const size = ogSize;
export const contentType = "image/png";

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const template = await getPublishedTemplate((await params).slug);
  return ogCard({
    kicker: template ? `${template.businessType} template, from ${formatPrice(template.startingPrice)}` : "Template",
    title: template?.name ?? "Website templates",
    image: template?.previewImage,
  });
}
