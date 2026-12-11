"use client";

import { animate, m, useMotionValue, useSpring, type AnimationPlaybackControls, type MotionValue } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type RefObject } from "react";
import type { Template } from "@/lib/db/schema";
import { easeOut } from "@/lib/motion";
import { previewTarget } from "@/lib/previews";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

export type PreviewMode = "desktop" | "mobile";
/** A template plus blurred placeholders for the top of its screenshots (made on the server). */
export type CarouselTemplate = Template & { blur?: string; mobileBlur?: string };

/** Seconds for one pass from top to bottom of a screenshot, and the pause at each end. */
const PASS_SECONDS = 15;
const END_PAUSE = 1.4;

/** Slow at both ends, like a hand scrolling: the same curve as sine in-out. */
const sineInOut = [0.37, 0, 0.63, 1] as const;

/**
 * Scrolls a tall screenshot inside its viewport: down, pause, back up, pause, repeat. Only while
 * `playing`. When it starts playing again after being away, it jumps back to the top with a quick
 * fade. With `byHand`, hovering pauses it and the mouse wheel scrolls the screenshot instead of the
 * page (until the screenshot reaches its end, then the page takes over again).
 *
 * `offset` is the screenshot's translateY (zero or less); it lives as long as the frame, so the
 * position carries over while `playing` switches on and off.
 */
function usePreviewScroll(
  viewport: RefObject<HTMLDivElement | null>,
  shot: RefObject<HTMLDivElement | null>,
  offset: MotionValue<number>,
  opacity: MotionValue<number>,
  src: string,
  playing: boolean,
  byHand: boolean,
) {
  const lastSrc = useRef(src);
  useEffect(() => {
    const vp = viewport.current;
    const el = shot.current;
    if (!vp || !el) return;

    // A new screenshot (the mode changed) starts at its top.
    if (lastSrc.current !== src) {
      lastSrc.current = src;
      offset.jump(0);
      opacity.jump(1);
    }

    const pos = () => -offset.get();
    const setPos = (y: number) => offset.jump(-y);
    const max = () => Math.max(0, el.offsetHeight - vp.clientHeight);
    let dir = 1;
    let hovering = false;
    let pass: AnimationPlaybackControls | null = null;
    let fade: AnimationPlaybackControls | null = null;

    const stop = () => {
      pass?.stop();
      pass = null;
    };
    const run = () => {
      stop();
      if (!playing || hovering) return;
      const m = max();
      if (m < 8) return;
      const y = pos();
      if ((dir > 0 && y >= m - 1) || (dir < 0 && y <= 1)) dir = -dir;
      const target = dir > 0 ? m : 0;
      const current = animate(offset, -target, {
        duration: Math.max(0.8, (Math.abs(target - y) / m) * PASS_SECONDS),
        delay: END_PAUSE,
        ease: sineInOut,
        onComplete: () => {
          if (pass !== current) return;
          pass = null;
          dir = -dir;
          run();
        },
      });
      pass = current;
    };

    if (playing && pos() > 1) {
      const out = animate(opacity, 0, {
        duration: 0.15,
        onComplete: () => {
          if (fade !== out) return;
          dir = 1;
          setPos(0);
          fade = animate(opacity, 1, { duration: 0.25 });
          run();
        },
      });
      fade = out;
    } else {
      opacity.jump(1);
      run();
    }

    // The screenshot's height is only known once it loads (or when the frame changes size).
    const resize = new ResizeObserver(() => {
      setPos(Math.min(pos(), max()));
      if (playing && !pass && opacity.get() === 1) run();
    });
    resize.observe(el);
    resize.observe(vp);

    const enter = () => {
      hovering = true;
      stop();
    };
    const leave = () => {
      hovering = false;
      run();
    };
    const wheel = (e: WheelEvent) => {
      if (!hovering) return;
      const next = Math.min(max(), Math.max(0, pos() + e.deltaY));
      if (next === pos()) return; // at an end: let the page scroll
      e.preventDefault();
      e.stopPropagation();
      dir = e.deltaY > 0 ? 1 : -1;
      setPos(next);
    };
    if (byHand) {
      vp.addEventListener("pointerenter", enter);
      vp.addEventListener("pointerleave", leave);
      vp.addEventListener("wheel", wheel, { passive: false });
    }

    return () => {
      stop();
      fade?.stop();
      fade = null;
      resize.disconnect();
      vp.removeEventListener("pointerenter", enter);
      vp.removeEventListener("pointerleave", leave);
      vp.removeEventListener("wheel", wheel);
    };
  }, [viewport, shot, offset, opacity, src, playing, byHand]);
}

/**
 * "Open live preview": a pill that trails the pointer inside the frame on a soft spring. It lands
 * under the pointer the moment the pointer comes in, rather than flying in from the corner.
 */
function useFollowPill(viewport: RefObject<HTMLDivElement | null>) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 420, damping: 38 });
  const springY = useSpring(y, { stiffness: 420, damping: 38 });
  useEffect(() => {
    const vp = viewport.current;
    if (!vp) return;
    const place = (e: PointerEvent, jump: boolean) => {
      const r = vp.getBoundingClientRect();
      const px = e.clientX - r.left + 14;
      const py = e.clientY - r.top + 14;
      x.set(px);
      y.set(py);
      if (jump) {
        springX.jump(px);
        springY.jump(py);
      }
    };
    const enter = (e: PointerEvent) => place(e, true);
    const move = (e: PointerEvent) => place(e, false);
    vp.addEventListener("pointerenter", enter);
    vp.addEventListener("pointermove", move);
    return () => {
      vp.removeEventListener("pointerenter", enter);
      vp.removeEventListener("pointermove", move);
    };
  }, [viewport, x, y, springX, springY]);
  return { x: springX, y: springY };
}

function LockIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-3 shrink-0"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" />
      <path d="M5.5 7V5.25a2.5 2.5 0 0 1 5 0V7" />
    </svg>
  );
}

/**
 * The preview: a browser window (desktop) or a phone (mobile) with the template's full-page
 * screenshot scrolling inside. Switching mode morphs one into the other with a layout animation.
 */
export function TemplateFrame({
  t,
  mode,
  playing,
  showImage,
  eager = false,
  interactive = false,
  morph = false,
  sizes,
}: {
  t: CarouselTemplate;
  mode: PreviewMode;
  /** Auto-scroll the screenshot. */
  playing: boolean;
  /** Render the screenshot at all (off-screen slides show only the blurred placeholder). */
  showImage: boolean;
  eager?: boolean;
  /** Hover to pause, wheel to scroll by hand, and the follow-the-pointer "Open live preview" pill. */
  interactive?: boolean;
  /** Animate the desktop ⇄ phone change. Only the slide in view needs it. */
  morph?: boolean;
  sizes: { desktop: string; mobile: string };
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const shot = useRef<HTMLDivElement>(null);
  const shotY = useMotionValue(0);
  const shotOpacity = useMotionValue(1);
  const target = previewTarget(t);
  const phone = mode === "mobile" && Boolean(t.mobilePreviewImage);
  const src = phone ? t.mobilePreviewImage! : t.previewImage;
  usePreviewScroll(viewport, shot, shotY, shotOpacity, src, playing, interactive);
  const pill = useFollowPill(viewport);

  const blur = phone ? t.mobileBlur : t.blur;
  const layout = morph;
  const transition = { duration: 0.55, ease: easeOut };

  return (
    <m.div
      layout={layout}
      transition={transition}
      className={cn(
        "relative flex flex-col overflow-hidden border border-line",
        phone ? "aspect-[9/19.5] h-full bg-[#0d0d0f] p-2" : "h-full w-full bg-surface",
      )}
      style={{
        borderRadius: phone ? 46 : 18,
        boxShadow: `0 30px 70px -32px ${t.accentColor}a6, 0 22px 44px -26px rgb(0 0 0 / 0.9)`,
      }}
    >
      {phone ? (
        <span
          aria-hidden
          className="absolute top-4 left-1/2 z-20 h-[1.15rem] w-[28%] -translate-x-1/2 rounded-full bg-black"
        />
      ) : (
        <m.div
          layout={layout ? "position" : false}
          transition={transition}
          className="flex h-11 shrink-0 items-center gap-3 border-b border-line px-4"
          aria-hidden
        >
          <span className="flex w-12 gap-1.5">
            <span className="size-2.5 rounded-full bg-line-strong" />
            <span className="size-2.5 rounded-full bg-line-strong" />
            <span className="size-2.5 rounded-full bg-line-strong" />
          </span>
          <span className="mx-auto flex h-7 w-[min(26rem,62%)] items-center justify-center gap-1.5 rounded-full bg-raised px-3 text-xs text-muted">
            <LockIcon />
            <span className="truncate">{t.previewUrlLabel || `${site.host}/preview/${t.slug}`}</span>
          </span>
          <span className="w-12" />
        </m.div>
      )}

      <m.div
        ref={viewport}
        layout={layout}
        transition={transition}
        className={cn("group/frame relative min-h-0 flex-1 overflow-hidden bg-raised", phone && "rounded-[38px]")}
      >
        {blur ? (
          <div
            aria-hidden
            className="absolute inset-0 scale-110 bg-cover bg-top blur-xl"
            style={{ backgroundImage: `url(${blur})` }}
          />
        ) : (
          <div aria-hidden className="absolute inset-0" style={{ backgroundColor: `${t.accentColor}1f` }} />
        )}
        <m.div ref={shot} key={src} className="relative" style={{ y: shotY, opacity: shotOpacity }}>
          {showImage && (
            <Image
              src={src}
              alt={`The ${t.name} template, ${phone ? "on a phone" : "full page"}`}
              width={phone ? 780 : 1280}
              height={phone ? 11000 : 5600}
              sizes={phone ? sizes.mobile : sizes.desktop}
              loading={eager ? "eager" : "lazy"}
              className="block h-auto w-full opacity-0 transition-opacity duration-500 data-[loaded]:opacity-100"
              onLoad={(e) => {
                e.currentTarget.dataset.loaded = "";
              }}
            />
          )}
        </m.div>
        {/* Clicking the screenshot opens the live preview too. Hidden from the keyboard and screen readers:
            the "Live preview" button beside it is the same link. */}
        {target.kind !== "missing" && (
          <Link
            href={target.href}
            tabIndex={-1}
            aria-hidden
            className="absolute inset-0 z-10 cursor-pointer"
            prefetch={false}
            {...(target.kind === "external" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {interactive && (
              <m.span
                style={pill}
                className="pointer-events-none absolute top-0 left-0 rounded-full bg-fg px-3.5 py-1.5 text-sm font-medium whitespace-nowrap text-canvas opacity-0 shadow-lg transition-opacity duration-200 group-hover/frame:opacity-100"
              >
                Open live preview
              </m.span>
            )}
          </Link>
        )}
      </m.div>
    </m.div>
  );
}

/** Two digits that roll like an odometer when the number changes. */
export function Odometer({ value, className }: { value: number; className?: string }) {
  const digits = String(value).padStart(2, "0").split("").map(Number);
  return (
    <span className={cn("inline-flex", className)} aria-hidden>
      {digits.map((d, place) => (
        <span key={place} className="relative inline-block h-[1em] overflow-hidden leading-none">
          <span
            className="flex flex-col transition-transform duration-[650ms] ease-[var(--ease-out)]"
            style={{ transform: `translateY(${-d * 10}%)` }}
          >
            {Array.from({ length: 10 }, (_, n) => (
              <span key={n} className="block h-[1em] leading-none">
                {n}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

/** Desktop / Mobile switch with a sliding indicator. */
export function ModeToggle({ mode, onChange }: { mode: PreviewMode; onChange: (mode: PreviewMode) => void }) {
  return (
    <div
      role="group"
      aria-label="Preview size"
      className="relative inline-grid grid-cols-2 rounded-full border border-line p-1"
    >
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-raised transition-transform duration-300 ease-[var(--ease-out)]"
        style={{ transform: mode === "mobile" ? "translateX(100%)" : "none" }}
      />
      {(["desktop", "mobile"] as const).map((m) => (
        <button
          key={m}
          type="button"
          aria-pressed={mode === m}
          onClick={() => onChange(m)}
          className={cn(
            "relative h-9 rounded-full px-4 text-sm transition-colors duration-200",
            mode === m ? "text-fg" : "text-muted hover:text-fg",
          )}
        >
          {m === "desktop" ? "Desktop" : "Mobile"}
        </button>
      ))}
    </div>
  );
}
