import type { ReactNode } from "react";
import { STAND_DROP, type DeviceId, type Geometry, type Orientation, type Rect } from "./device-geometry";

/**
 * A device drawn in CSS and inline SVG around the preview's page. Everything but the page slot is
 * decoration (aria-hidden). The slot is the same element whatever the device, so the iframe inside it
 * is never moved or reloaded: switching devices only restyles what's around it.
 */
type Props = {
  device: DeviceId;
  orientation: Orientation;
  geo: Geometry;
  bare: boolean;
  /** Frame color (the chosen finish). */
  color: string;
  /** The template's theme color, which Safari uses for the iPhone status bar. */
  themeColor: string;
  /** Domain and path for the address bars. */
  address: string;
  /** Touch-style cursor over the screen. */
  touch: boolean;
  children: ReactNode;
};

const UI_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif';

export function DeviceFrame({ device, orientation, geo, bare, color, themeColor, address, touch, children }: Props) {
  const { body, screen, view } = geo;
  const metal = device !== "desktop";
  const screenBg = bare ? "transparent" : device === "mobile" ? themeColor : device === "tablet" ? "#f6f6f8" : "#ffffff";
  const key = `${device}-${orientation}`;

  return (
    <div className="dv-t absolute" style={{ left: geo.margin, top: geo.margin, width: body.w, height: body.h }}>
      {!bare && device === "desktop" && <Stand key="stand" bodyW={body.w} bodyH={body.h} />}

      {!bare &&
        geo.buttons.map((b, i) => (
          <span
            key={`${key}-${i}`}
            aria-hidden
            className="dv-in absolute"
            style={{
              left: b.x,
              top: b.y,
              width: b.w,
              height: b.h,
              borderRadius: 2,
              backgroundColor: b.kind === "control" ? "#2a2b2e" : color,
              backgroundImage:
                b.edge === "left" || b.edge === "right"
                  ? "linear-gradient(90deg, rgb(0 0 0 / 0.28), rgb(255 255 255 / 0.35) 45%, rgb(0 0 0 / 0.18))"
                  : "linear-gradient(180deg, rgb(0 0 0 / 0.28), rgb(255 255 255 / 0.35) 45%, rgb(0 0 0 / 0.18))",
            }}
          />
        ))}

      {/* Body: the colored edge, then the black glass around the display. */}
      <div
        aria-hidden
        className={`dv-t absolute inset-0 ${metal ? "dv-shell-metal" : "dv-shell-matte"}`}
        style={{ borderRadius: body.radius, backgroundColor: bare ? "transparent" : color, opacity: bare ? 0 : 1 }}
      >
        <div
          className="dv-t absolute"
          style={{
            top: body.rim,
            left: body.rim,
            right: body.rim,
            bottom: body.rim,
            borderRadius: Math.max(0, body.radius - body.rim),
            backgroundColor: device === "desktop" ? "#0d0d0e" : "#050505",
          }}
        />
      </div>

      {!bare && geo.camera && (
        <span
          key={`cam-${key}`}
          aria-hidden
          className="dv-in absolute rounded-full"
          style={{
            left: geo.camera.x - geo.camera.r,
            top: geo.camera.y - geo.camera.r,
            width: geo.camera.r * 2,
            height: geo.camera.r * 2,
            background: "radial-gradient(circle at 35% 35%, #3b4a63 0 18%, #15161a 45%, #0b0b0d 100%)",
            boxShadow: "0 0 0 1px rgb(255 255 255 / 0.04)",
          }}
        />
      )}

      {/* The display. */}
      <div
        className={`dv-t dv-screen absolute overflow-hidden ${touch ? "dv-touch" : ""}`}
        style={{
          left: screen.x,
          top: screen.y,
          width: screen.w,
          height: screen.h,
          borderRadius: screen.radius,
          backgroundColor: screenBg,
          fontFamily: UI_FONT,
        }}
      >
        {!bare && geo.bars.status && device === "mobile" && (
          <PhoneStatusBar key={`sb-${key}`} rect={geo.bars.status} island={geo.island} ink={inkOn(themeColor)} />
        )}
        {!bare && geo.bars.status && device === "tablet" && <TabletStatusBar key={`sb-${key}`} rect={geo.bars.status} />}
        {!bare && geo.bars.address && device === "tablet" && (
          <TabletToolbar key={`ab-${key}`} rect={geo.bars.address} address={address} />
        )}
        {!bare && geo.bars.browser && <BrowserBar key="browser" rect={geo.bars.browser} address={address} />}

        {/* The page slot. Always this element, always this place in the tree. */}
        <div
          className="dv-t absolute bg-white"
          style={{ left: view.x, top: view.y, width: view.w, height: view.h }}
        >
          {children}
        </div>

        {!bare && geo.bars.address && device === "mobile" && (
          <PhoneAddressBar key={`ab-${key}`} rect={geo.bars.address} address={address} compact={orientation === "landscape"} />
        )}
        {!bare && geo.bars.home && (
          <HomeIndicator key={`hi-${key}`} rect={geo.bars.home} wide={orientation === "landscape"} />
        )}
        {!bare && geo.island && (
          <span
            key={`di-${key}`}
            aria-hidden
            className="dv-in absolute rounded-full bg-black"
            style={{ left: geo.island.x, top: geo.island.y, width: geo.island.w, height: geo.island.h }}
          >
            <span
              className="absolute rounded-full"
              style={{
                width: 11,
                height: 11,
                ...(orientation === "portrait"
                  ? { right: 12, top: (geo.island.h - 11) / 2 }
                  : { bottom: 12, left: (geo.island.w - 11) / 2 }),
                background: "radial-gradient(circle at 40% 40%, #1f2a44 0 30%, #08090c 70%)",
              }}
            />
          </span>
        )}
      </div>
    </div>
  );
}

/** Dark text on a light color, light text on a dark one. */
function inkOn(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "#000";
  const n = parseInt(m[1], 16);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return L > 0.4 ? "#000" : "#fff";
}

function box(rect: Rect) {
  return { left: rect.x, top: rect.y, width: rect.w, height: rect.h } as const;
}

function PhoneStatusBar({ rect, island, ink }: { rect: Rect; island?: Rect; ink: string }) {
  // Time and icons are centred in the two "ears" either side of the Dynamic Island.
  const ear = island ? island.x : rect.w / 3;
  const mid = island ? island.y + island.h / 2 : rect.h / 2;
  return (
    <div aria-hidden className="dv-in absolute" style={{ ...box(rect), color: ink }}>
      <span
        className="absolute text-center font-semibold"
        style={{ left: 0, width: ear, top: mid - 11, fontSize: 17, lineHeight: "22px", letterSpacing: "-0.02em" }}
      >
        9:41
      </span>
      <span className="absolute flex items-center justify-center gap-[6px]" style={{ right: 0, width: ear, top: mid - 7, height: 14 }}>
        <SignalIcon />
        <WifiIcon />
        <BatteryIcon />
      </span>
    </div>
  );
}

function TabletStatusBar({ rect }: { rect: Rect }) {
  return (
    <div aria-hidden className="dv-in absolute flex items-center justify-between px-[22px] text-black" style={box(rect)}>
      <span className="font-semibold" style={{ fontSize: 13 }}>
        9:41 <span className="ml-1 font-normal">Mon Jun 8</span>
      </span>
      <span className="flex items-center gap-[6px]" style={{ fontSize: 13 }}>
        <WifiIcon />
        <span className="font-medium">100%</span>
        <BatteryIcon />
      </span>
    </div>
  );
}

function TabletToolbar({ rect, address }: { rect: Rect; address: string }) {
  const field = Math.min(520, Math.round(rect.w * 0.5));
  return (
    <div
      aria-hidden
      className="dv-in absolute flex items-center border-b border-black/10 px-[18px] text-[#007aff]"
      style={box(rect)}
    >
      <span className="flex items-center gap-[22px]">
        <SidebarIcon />
        <Chevron dir="left" />
        <Chevron dir="right" muted />
      </span>
      <span
        className="absolute flex h-[36px] items-center justify-center gap-2 rounded-[10px] bg-[#e4e4e9] px-4 text-black"
        style={{ left: (rect.w - field) / 2, width: field, top: 7 }}
      >
        <LockIcon />
        <span className="truncate" style={{ fontSize: 15 }}>
          {address}
        </span>
      </span>
      <span className="ml-auto flex items-center gap-[22px]">
        <ShareIcon />
        <PlusIcon />
        <TabsIcon />
      </span>
    </div>
  );
}

function PhoneAddressBar({ rect, address, compact }: { rect: Rect; address: string; compact: boolean }) {
  const pillW = compact ? 440 : rect.w - 24;
  const pillH = compact ? 28 : 44;
  return (
    <div aria-hidden className="dv-in absolute bg-[#f2f2f6]" style={box(rect)}>
      <span
        className="absolute flex items-center rounded-full bg-white text-black shadow-[0_1px_3px_rgb(0_0_0/0.12),0_0_0_0.5px_rgb(0_0_0/0.06)]"
        style={{ left: (rect.w - pillW) / 2, top: (rect.h - pillH) / 2, width: pillW, height: pillH, padding: compact ? "0 12px" : "0 14px" }}
      >
        <span className="shrink-0 font-semibold text-black/80" style={{ fontSize: compact ? 12 : 14 }}>
          <span style={{ fontSize: compact ? 10 : 12 }}>A</span>A
        </span>
        <span className="min-w-0 flex-1 truncate px-2 text-center" style={{ fontSize: compact ? 13 : 15 }}>
          {address}
        </span>
        <ReloadIcon />
      </span>
    </div>
  );
}

function HomeIndicator({ rect, wide }: { rect: Rect; wide: boolean }) {
  const w = wide ? 200 : 144;
  return (
    <div aria-hidden className="dv-in absolute bg-[#f2f2f6]" style={box(rect)}>
      <span
        className="absolute rounded-full bg-black/85"
        style={{ left: (rect.w - w) / 2, width: w, height: 5, top: rect.h - (wide ? 9 : 13) }}
      />
    </div>
  );
}

function BrowserBar({ rect, address }: { rect: Rect; address: string }) {
  return (
    <div
      aria-hidden
      className="dv-in absolute flex items-center gap-4 border-b border-black/10 bg-[#ededf0] pl-4 text-black/55"
      style={{ ...box(rect), fontFamily: "system-ui, sans-serif" }}
    >
      <span className="flex gap-2">
        <span className="size-3 rounded-full bg-[#ff5f57]" />
        <span className="size-3 rounded-full bg-[#febc2e]" />
        <span className="size-3 rounded-full bg-[#28c840]" />
      </span>
      <span className="ml-2 flex items-center gap-3">
        <Chevron dir="left" small />
        <Chevron dir="right" small muted />
      </span>
      <span className="flex h-[26px] w-[620px] items-center gap-2 rounded-full border border-black/10 bg-white px-3 text-black/80">
        <LockIcon small />
        <span className="truncate" style={{ fontSize: 13 }}>
          {address}
        </span>
      </span>
    </div>
  );
}

/** Slim angular neck on a flat, low base. Sits behind the body; its top is hidden by it. */
function Stand({ bodyW, bodyH }: { bodyW: number; bodyH: number }) {
  const w = 640;
  const tuck = 90; // how far the neck starts up behind the body
  const h = tuck + STAND_DROP - 8;
  const baseTop = h - 40;
  return (
    <svg
      aria-hidden
      className="dv-in absolute"
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{ left: (bodyW - w) / 2, top: bodyH - tuck }}
    >
      <defs>
        <linearGradient id="dv-neck-l" x1="0" x2="1">
          <stop offset="0" stopColor="#3c3d41" />
          <stop offset="1" stopColor="#2c2d31" />
        </linearGradient>
        <linearGradient id="dv-neck-r" x1="0" x2="1">
          <stop offset="0" stopColor="#222326" />
          <stop offset="1" stopColor="#18191b" />
        </linearGradient>
        <linearGradient id="dv-base" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#36373b" />
          <stop offset="1" stopColor="#202124" />
        </linearGradient>
        <linearGradient id="dv-sheen" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.38" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.02" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="dv-reflect" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Neck: two faces with a crease, narrowing and leaning back slightly toward the base. */}
      <path d={`M${w / 2 - 46} 0 L${w / 2} 0 L${w / 2 - 2} ${baseTop + 6} L${w / 2 - 34} ${baseTop + 6} Z`} fill="url(#dv-neck-l)" />
      <path d={`M${w / 2} 0 L${w / 2 + 46} 0 L${w / 2 + 34} ${baseTop + 6} L${w / 2 - 2} ${baseTop + 6} Z`} fill="url(#dv-neck-r)" />
      {/* Base: a thin plate seen from slightly above, with its front edge. */}
      <path
        d={`M${w / 2 - 200} ${baseTop + 4} Q${w / 2 - 196} ${baseTop} ${w / 2 - 186} ${baseTop} L${w / 2 + 186} ${baseTop} Q${w / 2 + 196} ${baseTop} ${w / 2 + 200} ${baseTop + 4} L${w / 2 + 248} ${baseTop + 26} Q${w / 2 + 254} ${baseTop + 30} ${w / 2 + 244} ${baseTop + 30} L${w / 2 - 244} ${baseTop + 30} Q${w / 2 - 254} ${baseTop + 30} ${w / 2 - 248} ${baseTop + 26} Z`}
        fill="url(#dv-base)"
      />
      <path
        d={`M${w / 2 - 200} ${baseTop + 4} L${w / 2 + 200} ${baseTop + 4} L${w / 2 + 248} ${baseTop + 26} L${w / 2 - 248} ${baseTop + 26} Z`}
        fill="url(#dv-sheen)"
      />
      {/* The neck's reflection on the plate. */}
      <path d={`M${w / 2 - 34} ${baseTop + 6} L${w / 2 + 34} ${baseTop + 6} L${w / 2 + 44} ${baseTop + 28} L${w / 2 - 44} ${baseTop + 28} Z`} fill="url(#dv-reflect)" />
      <rect x={w / 2 - 246} y={baseTop + 30} width={492} height={6} rx={3} fill="#141416" />
    </svg>
  );
}

/* Small interface glyphs. */

function SignalIcon() {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
      <rect x="0" y="8" width="3" height="4" rx="1" />
      <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
      <rect x="10" y="3" width="3" height="9" rx="1" />
      <rect x="15" y="0" width="3" height="12" rx="1" />
    </svg>
  );
}

function WifiIcon() {
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor">
      <path d="M8 2.3c2.3 0 4.4.9 6 2.4l1.2-1.2C13.3 1.6 10.8.5 8 .5S2.7 1.6.8 3.5L2 4.7c1.6-1.5 3.7-2.4 6-2.4Z" />
      <path d="M8 5.6c1.4 0 2.6.5 3.6 1.4l1.2-1.2C11.5 4.6 9.8 3.9 8 3.9S4.5 4.6 3.2 5.8L4.4 7c1-.9 2.2-1.4 3.6-1.4Z" />
      <path d="M8 8.9c.6 0 1.1.2 1.5.6L8 11.5 6.5 9.5c.4-.4.9-.6 1.5-.6Z" />
    </svg>
  );
}

function BatteryIcon() {
  return (
    <svg width="27" height="13" viewBox="0 0 27 13">
      <rect x="0.5" y="0.5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" strokeOpacity="0.4" />
      <rect x="2" y="2" width="20" height="9" rx="2" fill="currentColor" />
      <path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" fill="currentColor" fillOpacity="0.45" />
    </svg>
  );
}

function Chevron({ dir, muted, small }: { dir: "left" | "right"; muted?: boolean; small?: boolean }) {
  const s = small ? 14 : 20;
  return (
    <svg width={s} height={s} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity={muted ? 0.35 : 1}>
      <path d={dir === "left" ? "M12.5 4 6.5 10l6 6" : "M7.5 4l6 6-6 6"} />
    </svg>
  );
}

function LockIcon({ small }: { small?: boolean }) {
  const s = small ? 11 : 12;
  return (
    <svg width={s} height={s + 2} viewBox="0 0 12 14" fill="currentColor" className="shrink-0 opacity-60">
      <path d="M3 6V4.2a3 3 0 0 1 6 0V6h.5A1.5 1.5 0 0 1 11 7.5v5A1.5 1.5 0 0 1 9.5 14h-7A1.5 1.5 0 0 1 1 12.5v-5A1.5 1.5 0 0 1 2.5 6H3Zm1.5 0h3V4.2a1.5 1.5 0 0 0-3 0V6Z" />
    </svg>
  );
}

function ReloadIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="shrink-0 opacity-75">
      <path d="M13.5 8A5.5 5.5 0 1 1 11.8 4" />
      <path d="M12.5 1.5v3h-3" strokeLinejoin="round" />
    </svg>
  );
}

function SidebarIcon() {
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="1" y="1" width="20" height="16" rx="3" />
      <path d="M8 1v16" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg width="18" height="22" viewBox="0 0 18 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8H3.5A1.5 1.5 0 0 0 2 9.5v9A1.5 1.5 0 0 0 3.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 14.5 8H12" />
      <path d="M9 13V1.5M5.5 5 9 1.5 12.5 5" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M9 2v14M2 9h14" />
    </svg>
  );
}

function TabsIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="1" y="5" width="14" height="14" rx="2.5" />
      <path d="M5 1h11.5A2.5 2.5 0 0 1 19 3.5V15" strokeLinecap="round" />
    </svg>
  );
}
