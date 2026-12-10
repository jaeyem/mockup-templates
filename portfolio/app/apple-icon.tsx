import { ImageResponse } from "next/og";
import { markPath, markViewBox } from "@/lib/brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon: the mark on the near-black canvas, nudged down a little so the triangle looks centred. iOS rounds the corners itself. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0a0a0b",
      }}
    >
      <svg width="116" height="96" viewBox={markViewBox} style={{ marginTop: 10 }}>
        <path d={markPath} fill="#ff6b2c" />
      </svg>
    </div>,
    size,
  );
}
