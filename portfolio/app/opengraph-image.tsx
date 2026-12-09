import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: websites for local businesses`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The van panel: fleet blue, slanted lettering and the livery stripe bending up at its vertex. */
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: "#1d3fd8",
        color: "#ffffff",
        fontFamily: "sans-serif",
      }}
    >
      <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", top: 0, left: 0 }}>
        <path d="M0 540H746.4L1061.4 0H1100.8L766 574H0z" fill="#ff5b14" />
      </svg>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px 120px",
          width: 760,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 800 }}>
          <svg width="52" height="31" viewBox="0 0 40 24">
            <path d="M0 24h26L40 0h-9l-9.33 16H4.67z" fill="#ff5b14" />
          </svg>
          {site.name}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 108,
            fontWeight: 800,
            fontStyle: "italic",
            lineHeight: 0.92,
            letterSpacing: -4,
            transform: "skewX(-6deg)",
          }}
        >
          <span>Your business,</span>
          <span>open online.</span>
        </div>
      </div>
    </div>,
    size,
  );
}
