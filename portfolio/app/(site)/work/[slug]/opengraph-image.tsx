import { getPublishedProject } from "@/lib/db/queries";
import { ogCard, ogSize } from "@/lib/og";

export const alt = "Case study";
export const size = ogSize;
export const contentType = "image/png";

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const project = await getPublishedProject((await params).slug);
  return ogCard({
    kicker: project ? `Case study, ${project.category.toLowerCase()}` : "Case study",
    title: project?.title ?? "Selected work",
    image: project?.coverImage,
  });
}
