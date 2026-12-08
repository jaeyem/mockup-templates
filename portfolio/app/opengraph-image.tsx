import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: websites and web apps for businesses`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Shopfront shutter, half rolled up, over the site's promise. */
export default function OpenGraphImage() {
  const slats = Array.from({ length: 7 });
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#f5f7fa",
        color: "#14213d",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          width: 720,
        }}
      >
        <div style={{ display: "flex", fontSize: 30, fontWeight: 700 }}>{site.name}</div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 104,
            fontWeight: 800,
            lineHeight: 0.95,
            letterSpacing: -3,
          }}
        >
          <span>Your business,</span>
          <span>open online.</span>
        </div>
        <div style={{ display: "flex" }}>
          <span style={{ background: "#ffc425", padding: "14px 26px", borderRadius: 8, fontSize: 30, fontWeight: 700 }}>
            Get a free quote
          </span>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, background: "#14213d", padding: 40 }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            background: "#fff8ee",
            borderRadius: 14,
            overflow: "hidden",
          }}
        >
          {slats.map((_, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                height: 26,
                background: i % 2 ? "#c9d0d8" : "#dfe4e9",
                borderBottom: "3px solid #8f9aa6",
              }}
            />
          ))}
          <div style={{ display: "flex", height: 18, background: "#7b8794" }} />
          <div
            style={{
              display: "flex",
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              fontSize: 34,
              color: "#17795e",
              fontWeight: 700,
            }}
          >
            ● Live
          </div>
        </div>
      </div>
    </div>,
    size,
  );
}
