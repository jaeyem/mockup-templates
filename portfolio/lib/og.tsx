import "server-only";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { ImageResponse } from "next/og";
import { markPath, markViewBox } from "@/lib/brand";
import { site } from "@/lib/site";

export const ogSize = { width: 1200, height: 630 };

const color = {
  canvas: "#0a0a0b",
  surface: "#141416",
  line: "#26262a",
  fg: "#ededed",
  muted: "#8f8f95",
  accent: "#ff6b2c",
};

/** A local /public path becomes a data URL (files are traced into the deployment); https addresses pass through. */
async function imageSource(src: string | null | undefined): Promise<string | null> {
  if (!src) return null;
  if (src.startsWith("https://")) return src;
  if (!src.startsWith("/")) return null;
  try {
    const data = await readFile(join(process.cwd(), "public", src));
    const type = extname(src).toLowerCase() === ".png" ? "image/png" : "image/jpeg";
    return `data:${type};base64,${data.toString("base64")}`;
  } catch {
    return null;
  }
}

/**
 * The share card, in the site's "after hours" look: near-black, the studio's mark, a large headline,
 * and one lit window on the right (a screenshot cropped from the top) when there is one.
 */
export async function ogCard({ kicker, title, image }: { kicker: string; title: string; image?: string | null }) {
  const src = await imageSource(image);
  const titleSize = title.length > 40 ? 64 : title.length > 24 ? 80 : 96;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: color.canvas,
        color: color.fg,
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 0 64px 72px",
          width: src ? 700 : 1200,
          paddingRight: src ? 40 : 72,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 32, fontWeight: 600 }}>
          <svg width="46" height="38" viewBox={markViewBox}>
            <path d={markPath} fill={color.accent} />
          </svg>
          {site.name}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", fontSize: 28, color: color.muted }}>{kicker}</div>
          <div
            style={{
              display: "flex",
              fontSize: titleSize,
              fontWeight: 600,
              lineHeight: 0.98,
              letterSpacing: -3,
            }}
          >
            {title}
          </div>
        </div>
      </div>
      {src && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginTop: 64,
            width: 460,
            height: 566,
            borderTopLeftRadius: 20,
            border: `1px solid ${color.line}`,
            borderRight: "none",
            borderBottom: "none",
            background: color.surface,
            overflow: "hidden",
          }}
        >
          <div style={{ display: "flex", gap: 8, padding: "14px 18px" }}>
            <div style={{ width: 12, height: 12, borderRadius: 6, background: color.line }} />
            <div style={{ width: 12, height: 12, borderRadius: 6, background: color.line }} />
            <div style={{ width: 12, height: 12, borderRadius: 6, background: color.line }} />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- rendered by ImageResponse, not the browser */}
          <img src={src} alt="" width={460} height={526} style={{ objectFit: "cover", objectPosition: "top" }} />
        </div>
      )}
    </div>,
    ogSize,
  );
}
