import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon: the vertex mark on night navy. iOS rounds the corners itself. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0a1230",
      }}
    >
      <svg width="120" height="72" viewBox="0 0 40 24">
        <path d="M0 24h26L40 0h-9l-9.33 16H4.67z" fill="#ff5b14" />
      </svg>
    </div>,
    size,
  );
}
