import { ogCard, ogSize } from "@/lib/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: ${site.role.toLowerCase()}`;
export const size = ogSize;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return ogCard({
    kicker: "Websites and web apps from $300",
    title: "For growing businesses",
    image: "/template-shots/plumbing.jpg",
  });
}
