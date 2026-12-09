"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

type Device = "desktop" | "phone";

/** Width the desktop view is rendered at, so templates show their full desktop layout. */
const DESKTOP_WIDTH = 1440;
/** Height of the visible desktop frame, in CSS pixels on this page. */
const FRAME_HEIGHT = "min(78dvh, 52rem)";

/** A desktop-width iframe scaled down to fit its container. */
function DesktopFrame({ src, title }: { src: string; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, el.clientWidth / DESKTOP_WIDTH));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={box} className="relative overflow-hidden bg-paper" style={{ height: FRAME_HEIGHT }}>
      {scale > 0 && (
        <iframe
          src={src}
          title={title}
          loading="lazy"
          className="absolute top-0 left-0 block origin-top-left"
          style={{
            width: DESKTOP_WIDTH,
            height: `calc(${FRAME_HEIGHT} / ${scale})`,
            transform: `scale(${scale})`,
          }}
        />
      )}
    </div>
  );
}

/**
 * The live template in a frame, switchable between a desktop window and a phone.
 * On small screens the frame is the screen's own width, so only the phone view is offered.
 */
export function TemplatePreview({ src, title }: { src: string; title: string }) {
  const [device, setDevice] = useState<Device>("desktop");
  const reduce = useReducedMotion();
  const transition = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 380, damping: 36 };

  return (
    <div>
      <div
        role="group"
        aria-label="Preview size"
        className="hidden gap-1 rounded-full border-2 border-ink p-1 md:inline-flex"
      >
        {(["desktop", "phone"] as const).map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={device === d}
            onClick={() => setDevice(d)}
            className={`relative rounded-full px-4 py-1.5 text-base font-semibold ${device === d ? "text-paper" : "text-ink"}`}
          >
            {device === d && (
              <motion.span
                layoutId="device-pill"
                className="absolute inset-0 rounded-full bg-ink"
                transition={transition}
              />
            )}
            <span className="relative">{d === "desktop" ? "Desktop" : "Phone"}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 md:mt-8">
        {device === "desktop" ? (
          <div className="overflow-hidden rounded-screen border-2 border-ink bg-ink max-md:hidden">
            <div className="flex gap-1.5 px-3 py-2" aria-hidden>
              <span className="size-2.5 rounded-full bg-ink-soft" />
              <span className="size-2.5 rounded-full bg-ink-soft" />
              <span className="size-2.5 rounded-full bg-ink-soft" />
            </div>
            <DesktopFrame src={src} title={title} />
          </div>
        ) : null}
        <div className={device === "phone" ? "block" : "md:hidden"}>
          <div className="mx-auto w-full max-w-[24.5rem] rounded-[2.4rem] bg-ink p-2.5">
            <iframe
              src={src}
              title={title}
              className="block h-[min(76dvh,50rem)] w-full rounded-[1.9rem] bg-paper"
              {...(device === "desktop" ? { loading: "lazy" as const } : {})}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
