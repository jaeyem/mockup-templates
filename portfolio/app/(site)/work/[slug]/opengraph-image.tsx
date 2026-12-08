import { ImageResponse } from "next/og";
import { getPublishedProject } from "@/lib/db/queries";
import { site } from "@/lib/site";

export const alt = "Case study";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getPublishedProject(slug);
  const title = project?.title ?? "Case study";
  const category = project?.category ?? "Project";

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#14213d",
        color: "#ffffff",
        padding: "64px 72px",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, color: "#d9dee4" }}>
        <div style={{ width: 18, height: 18, borderRadius: 9, background: "#17795e" }} />
        {category}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: title.length > 32 ? 76 : 100,
          fontWeight: 800,
          lineHeight: 1,
          letterSpacing: -2,
        }}
      >
        {title}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 30 }}>
        <span>{site.name}</span>
        <span
          style={{ background: "#ffc425", color: "#14213d", padding: "12px 24px", borderRadius: 8, fontWeight: 700 }}
        >
          Case study
        </span>
      </div>
    </div>,
    size,
  );
}
