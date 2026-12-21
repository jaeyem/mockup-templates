"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { ChevronDown, ChevronUp, Frame, RotateCw, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { VertexMark } from "@/components/site/logo";
import { ButtonLink } from "@/components/ui/button";
import { cameFromSite } from "@/lib/nav-history";
import { site } from "@/lib/site";
import { isHostedTemplateUrl, TEMPLATE_HOST_ORIGIN } from "@/lib/template-host";
import { cn } from "@/lib/utils";
import { DeviceFrame } from "./device-frame";
import {
  bareGeometry,
  DEVICES,
  deviceSpec,
  fictionalDomain,
  fitScale,
  geometry,
  type DeviceId,
  type Orientation,
} from "./device-geometry";

/** Without template-ready by then, show the template anyway. */
const LOAD_TIMEOUT_MS = 8000;
/** On screens narrower than this the preview starts on the phone. */
const SMALL_QUERY = "(max-width: 767px)";
/** Below this scale the frame is too small to use: suggest hiding it. */
const TINY_SCALE = 0.35;
/** Room kept under the device for the finish swatches. */
const SWATCH_ROW = 56;
/** Session memory for "Hide frame". */
const BARE_KEY = "sv-preview-bare";
/** Matches the .dv-t transition. */
const MORPH_MS = 300;

type Status = "loading" | "ready";
type Room = { w: number; h: number };

const flip = (o: Orientation): Orientation => (o === "portrait" ? "landscape" : "portrait");

const noSubscribe = () => () => {};

/** True on screens narrower than 768 px. */
function useSmallScreen() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(SMALL_QUERY);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(SMALL_QUERY).matches,
    () => false,
  );
}

/** "Hide frame" as chosen earlier in this session. */
function useStoredBare() {
  return useSyncExternalStore(
    noSubscribe,
    () => {
      try {
        return sessionStorage.getItem(BARE_KEY) === "1";
      } catch {
        return false;
      }
    },
    () => false,
  );
}

type Props = {
  slug: string;
  name: string;
  businessType: string;
  src: string;
  /** The fictional business behind the template (from the host's manifest), for the address bars. */
  business?: string;
  /** The template's theme color (from the host's manifest), for the phone's status bar. */
  themeColor?: string;
};

/**
 * A template's demo page inside a realistic device: an iPhone, an iPad or a desktop monitor, drawn in
 * CSS and SVG at the device's real size and scaled to fit. One iframe stays put the whole time;
 * switching devices, rotating or hiding the frame only restyles what's around it, so the page never
 * reloads and keeps its place.
 */
export function PreviewShell({ slug, name, businessType, src, business, themeColor }: Props) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const small = useSmallScreen();
  const storedBare = useStoredBare();
  /** Null until the visitor picks: then the phone on small screens, the monitor otherwise. */
  const [chosenDevice, setDevice] = useState<DeviceId | null>(null);
  const device: DeviceId = chosenDevice ?? (small ? "mobile" : "desktop");
  const [orientation, setOrientation] = useState<Orientation>("portrait");
  const [finishes, setFinishes] = useState<Record<string, string>>(() =>
    Object.fromEntries(DEVICES.map((d) => [d.id, d.defaultFinish])),
  );
  const [bareChoice, setBare] = useState<boolean | null>(null);
  const bare = bareChoice ?? storedBare;
  const [room, setRoom] = useState<Room | null>(null);
  /** Rotation in progress: the device turns by this many degrees, then its screen re-lays out. */
  const [spin, setSpin] = useState(0);
  /** One frame with transitions off, for the instant re-layout at the end of a rotation. */
  const [still, setStill] = useState(false);
  const [barOpen, setBarOpen] = useState(true);
  const [status, setStatus] = useState<Status>("loading");
  const [path, setPath] = useState("/");
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const showBar = useRef<HTMLButtonElement>(null);
  const hideBar = useRef<HTMLButtonElement>(null);
  const deviceRef = useRef(device);
  /** The template (not the frame's blank start page) is in the frame. Never read from the frame's
   *  document to find out: Safari logs an error for every look into a cross-origin frame. */
  const loaded = useRef(false);

  /** A template on the template host (another origin): it talks to this page by postMessage. */
  const hosted = isHostedTemplateUrl(src);
  const spec = deviceSpec(device);
  const orient: Orientation = spec.rotates ? orientation : "portrait";
  const domain = fictionalDomain(business || name);
  const address = path === "/" ? domain : `${domain}${path}`;

  // The room to fill. ResizeObserver reports the first size before the first paint, and every change
  // after it (window resize, the bar hiding).
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setRoom((prev) => (prev && prev.w === r.width && prev.h === r.height ? prev : { w: r.width, h: r.height }));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /** Post to the template on the template host. Before it has loaded, the message would reach the
   *  frame's blank start page and log an origin error, so it waits. */
  const post = useCallback(
    (message: object) => {
      const win = frame.current?.contentWindow;
      if (!hosted || !loaded.current || !win) return;
      try {
        win.postMessage(message, TEMPLATE_HOST_ORIGIN);
      } catch {
        /* frame went away */
      }
    },
    [hosted],
  );

  /** Tell the template which device it's on (it hides its scrollbars on phone and tablet). */
  const tellDevice = useCallback(() => post({ type: "viewer-device", device: deviceRef.current }), [post]);

  useEffect(() => {
    deviceRef.current = device;
    tellDevice();
  }, [device, tellDevice]);

  // Show the template after 8 s even if it never says it's ready.
  useEffect(() => {
    const timer = window.setTimeout(() => setStatus("ready"), LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // Messages from the template host: { type: "template-ready" | "template-navigate", slug, path }.
  useEffect(() => {
    if (!hosted) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== TEMPLATE_HOST_ORIGIN || event.source !== frame.current?.contentWindow) return;
      const data = event.data as { type?: unknown; path?: unknown } | null;
      const p = typeof data?.path === "string" && data.path.startsWith("/") ? data.path : null;
      if (data?.type === "template-ready") {
        loaded.current = true;
        setStatus("ready");
        if (p) setPath(p);
        tellDevice(); // a full reload inside the frame forgets it
      } else if (data?.type === "template-navigate" && p) {
        setPath(p);
      }
    };
    window.addEventListener("message", onMessage);
    // The template may have loaded before this listener existed: ask it to say ready again.
    post({ type: "viewer-hello" });
    return () => window.removeEventListener("message", onMessage);
  }, [hosted, post, tellDevice]);

  // A page on this site (an older single-file demo) is readable: it's ready when it has loaded.
  useEffect(() => {
    if (hosted) return;
    const doc = frame.current?.contentDocument;
    if (doc?.readyState === "complete" && doc.location.href !== "about:blank") setStatus("ready");
  }, [hosted, room]);

  // Rotation, second half: the turn has finished, so swap to the other orientation's layout at once.
  useEffect(() => {
    if (!spin) return;
    const timer = window.setTimeout(() => {
      setStill(true);
      setOrientation((o) => flip(o));
      setSpin(0);
    }, MORPH_MS + 20);
    return () => window.clearTimeout(timer);
  }, [spin]);

  useEffect(() => {
    if (!still) return;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setStill(false));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [still]);

  const rotate = () => {
    if (!spec.rotates || spin) return;
    if (reduce || bare) setOrientation(flip(orientation));
    else setSpin(orientation === "portrait" ? 90 : -90); // turn clockwise into landscape, back again out of it
  };

  const chooseDevice = (id: DeviceId) => {
    if (spin) return;
    setDevice(id);
  };

  const setFrameHidden = (hidden: boolean) => {
    setBare(hidden);
    try {
      sessionStorage.setItem(BARE_KEY, hidden ? "1" : "0");
    } catch {
      /* storage blocked */
    }
  };

  // Bar hidden: focus the button that brings it back, and the other way round.
  const toggleBar = (open: boolean) => {
    setBarOpen(open);
    requestAnimationFrame(() => (open ? hideBar : showBar).current?.focus());
  };

  // Close: go back if the visitor came from this site, otherwise to the template's page.
  const close = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (cameFromSite()) {
      e.preventDefault();
      router.back();
    }
  };

  // Sizes. While turning, the device keeps its current layout and the target orientation sets the scale.
  const pad = room && room.w < 640 ? 12 : 24;
  const target: Orientation = spin ? flip(orient) : orient;
  const framedRoom = room && { w: room.w - pad * 2, h: room.h - pad * 2 - SWATCH_ROW };
  const geo = bare && room ? bareGeometry(device, orient, room) : geometry(device, orient);
  const targetBox = geometry(device, target).box;
  const scale = bare || !framedRoom ? 1 : fitScale(targetBox, framedRoom);
  const outer = bare ? geo.box : { w: targetBox.w * scale, h: targetBox.h * scale };
  const tiny = !bare && scale < TINY_SCALE;
  const finish = spec.finishes.find((f) => f.id === finishes[device]);
  const color = finish?.color ?? spec.color;

  return (
    <div className={cn("flex h-dvh flex-col overflow-hidden", bare ? "bg-canvas" : "dv-stage")}>
      <h1 className="sr-only">
        Live preview of {name}, a {businessType.toLowerCase()} website template
      </h1>
      <AnimatePresence initial={false}>
        {barOpen && (
          <m.div
            key="bar"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -16 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="shrink-0 px-2 pt-2 pb-2 sm:px-3"
          >
            <div
              role="toolbar"
              aria-label="Template preview"
              className="mx-auto flex h-14 max-w-6xl items-center gap-1.5 rounded-full border border-line bg-surface/95 p-1.5 pl-3 backdrop-blur sm:gap-2 sm:pl-4"
            >
              <Link
                href="/"
                className="flex h-11 shrink-0 items-center gap-2 rounded-full pr-1"
                aria-label={`${site.name}, home`}
              >
                <VertexMark className="h-5" />
                <span className="type-heading hidden text-lg leading-none md:inline">{site.name}</span>
              </Link>
              <span aria-hidden className="mx-1 hidden h-6 w-px bg-line sm:block" />
              <p className="min-w-0 flex-1 truncate text-base">
                <span className="font-medium">{name}</span>
                <span className="ml-2 hidden text-muted sm:inline">{businessType} template</span>
              </p>

              <ButtonLink href={`/contact?template=${slug}`} className="h-11 shrink-0 px-4 sm:px-5">
                <span className="sm:hidden">Use this</span>
                <span className="hidden sm:inline">Use this template</span>
              </ButtonLink>
              <Link
                href={`/templates/${slug}`}
                onClick={close}
                className="flex h-11 shrink-0 items-center gap-2 rounded-full px-3 text-base text-muted transition-colors hover:bg-raised hover:text-fg"
              >
                <X aria-hidden strokeWidth={2} className="size-5" />
                <span className="sr-only md:not-sr-only">Close preview</span>
              </Link>
              <button
                ref={hideBar}
                type="button"
                onClick={() => toggleBar(false)}
                aria-label="Hide this bar"
                className="grid size-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-raised hover:text-fg"
              >
                <ChevronUp aria-hidden strokeWidth={2} className="size-5" />
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {!barOpen && (
        <button
          ref={showBar}
          type="button"
          onClick={() => toggleBar(true)}
          aria-label="Show the preview bar"
          className="fixed top-3 right-3 z-50 grid size-11 place-items-center rounded-full border border-line bg-surface/95 text-fg shadow-lg backdrop-blur transition-colors hover:border-line-strong"
        >
          <ChevronDown aria-hidden strokeWidth={2} className="size-5" />
        </button>
      )}

      {/* The stage: the device sits on a soft floor, scaled to fit. */}
      <div ref={stage} className="relative min-h-0 flex-1 overflow-hidden">
        {room && (
          <div
            className={cn("absolute inset-0 flex flex-col items-center justify-center", still && "dv-still")}
            style={{ padding: bare ? 0 : pad }}
          >
            <div className="dv-t relative shrink-0" style={{ width: outer.w, height: outer.h }}>
              {!bare && <span aria-hidden className="dv-floor" />}
              <div
                className="dv-t absolute top-1/2 left-1/2"
                style={{
                  width: geo.box.w,
                  height: geo.box.h,
                  transform: `translate(-50%, -50%) scale(${scale}) rotate(${spin}deg)`,
                }}
              >
                <DeviceFrame
                  device={device}
                  orientation={orient}
                  geo={geo}
                  bare={bare}
                  color={color}
                  themeColor={themeColor || "#ffffff"}
                  address={address}
                  touch={device !== "desktop"}
                >
                  <iframe
                    ref={frame}
                    src={src}
                    title={`Live preview of ${name} template on ${spec.label}`}
                    onLoad={() => {
                      loaded.current = true;
                      if (!hosted) setStatus("ready");
                      post({ type: "viewer-hello" });
                      tellDevice();
                    }}
                    className={cn(
                      "block size-full border-0 bg-white transition-opacity duration-300",
                      status === "ready" ? "opacity-100" : "opacity-0",
                    )}
                  />
                  {status === "loading" && <Shimmer narrow={geo.view.w < 700} />}
                </DeviceFrame>
              </div>
            </div>

            {!bare && (
              <div className="flex shrink-0 items-end justify-center gap-3" style={{ height: SWATCH_ROW }}>
                {spec.finishes.length > 0 && (
                  <div role="group" aria-label={`${spec.label} finish`} className="flex items-center gap-1">
                    {spec.finishes.map((f) => {
                      const on = finishes[device] === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          aria-pressed={on}
                          aria-label={`${f.label} finish`}
                          title={f.label}
                          onClick={() => setFinishes((all) => ({ ...all, [device]: f.id }))}
                          className="grid size-9 place-items-center rounded-full"
                        >
                          <span
                            aria-hidden
                            className={cn(
                              "size-6 rounded-full shadow-[inset_0_1px_1px_rgb(255_255_255/0.45),inset_0_-1px_2px_rgb(0_0_0/0.35)] transition-[box-shadow,transform] duration-150",
                              on ? "scale-100 ring-2 ring-fg ring-offset-2 ring-offset-canvas" : "scale-90 ring-1 ring-white/15",
                            )}
                            style={{ backgroundColor: f.color }}
                          />
                        </button>
                      );
                    })}
                    <span className="ml-1 w-24 text-sm text-muted" aria-hidden>
                      {finish?.label}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {tiny && (
          <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center px-3">
            <p className="flex items-center gap-3 rounded-full border border-line bg-surface/95 py-1.5 pr-1.5 pl-4 text-sm shadow-lg backdrop-blur">
              The frame is very small on this screen.
              <button
                type="button"
                onClick={() => setFrameHidden(true)}
                className="h-9 shrink-0 rounded-full bg-fg px-4 font-medium whitespace-nowrap text-canvas"
              >
                Hide frame
              </button>
            </p>
          </div>
        )}
      </div>

      {/* Device controls. */}
      <div className="flex shrink-0 justify-center px-2 pt-1 pb-2 sm:pb-3">
        <div
          role="group"
          aria-label="Preview device"
          className="flex max-w-full items-center gap-1 rounded-full border border-line bg-surface/95 p-1.5 backdrop-blur"
        >
          <div role="group" aria-label="Device" className="flex shrink-0 rounded-full bg-canvas p-1">
            {DEVICES.map(({ id, label }) => {
              const on = device === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => chooseDevice(id)}
                  className={cn(
                    "relative flex h-9 items-center gap-2 rounded-full px-3 text-sm transition-colors duration-150",
                    on ? "text-on-accent" : "text-muted hover:text-fg",
                  )}
                >
                  {on && (
                    <m.span
                      layoutId="preview-device"
                      className="absolute inset-0 rounded-full bg-fg"
                      transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0.15, duration: 0.4 }}
                    />
                  )}
                  <DeviceIcon id={id} />
                  <span className="relative max-sm:sr-only">{label}</span>
                </button>
              );
            })}
          </div>
          <span aria-hidden className="mx-1 h-6 w-px bg-line" />
          <button
            type="button"
            onClick={rotate}
            disabled={!spec.rotates || !!spin}
            aria-label={spec.rotates ? `Rotate to ${flip(orient)}` : "Rotate (iPhone and iPad only)"}
            className="flex h-9 shrink-0 items-center gap-2 rounded-full px-3 text-sm text-muted transition-colors hover:bg-raised hover:text-fg disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted"
          >
            <RotateCw aria-hidden strokeWidth={2} className="size-4" />
            <span className="max-md:sr-only">Rotate</span>
          </button>
          <button
            type="button"
            aria-pressed={bare}
            onClick={() => setFrameHidden(!bare)}
            className={cn(
              "flex h-9 shrink-0 items-center gap-2 rounded-full px-3 text-sm transition-colors",
              bare ? "bg-raised text-fg" : "text-muted hover:bg-raised hover:text-fg",
            )}
          >
            <Frame aria-hidden strokeWidth={2} className="size-4" />
            <span className="max-md:sr-only">Hide frame</span>
          </button>
        </div>
      </div>

      <p className="sr-only" role="status">
        {status === "loading"
          ? "Loading the live preview."
          : `${name} is loaded, on ${spec.label}${spec.rotates ? ` in ${orient}` : ""}${bare ? ", without the frame" : ""}.`}
      </p>
    </div>
  );
}

/** Small outline drawings of the three devices for the toggle. */
function DeviceIcon({ id }: { id: DeviceId }) {
  const common = {
    "aria-hidden": true,
    className: "relative size-4",
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  if (id === "mobile")
    return (
      <svg {...common}>
        <rect x="4.2" y="1" width="7.6" height="14" rx="2" />
        <path d="M7 2.9h2" strokeWidth={1.6} />
      </svg>
    );
  if (id === "tablet")
    return (
      <svg {...common}>
        <rect x="2.2" y="1" width="11.6" height="14" rx="1.8" />
        <circle cx="3.7" cy="8" r="0.7" fill="currentColor" stroke="none" />
      </svg>
    );
  return (
    <svg {...common}>
      <rect x="1" y="2" width="14" height="8.6" rx="1" />
      <path d="M8 10.6 7.2 13.4M8 10.6l.8 2.8M5 14h6" />
    </svg>
  );
}

/** A soft placeholder of a small-business page, swept by a light shimmer, until the template is ready. */
function Shimmer({ narrow }: { narrow: boolean }) {
  return (
    <div aria-hidden className="dv-shimmer absolute inset-0 overflow-hidden bg-[#f4f4f5] p-[5%]">
      <div className="flex items-center justify-between">
        <div className="h-6 w-1/4 rounded-full bg-[#e4e4e7]" />
        {!narrow && <div className="h-4 w-2/5 rounded-full bg-[#e4e4e7]" />}
        <div className="h-9 w-1/6 rounded-full bg-[#e4e4e7]" />
      </div>
      <div className="mt-[10%] h-10 w-4/5 rounded-lg bg-[#e4e4e7]" />
      <div className="mt-3 h-10 w-3/5 rounded-lg bg-[#e4e4e7]" />
      <div className="mt-6 h-4 w-2/3 rounded-full bg-[#e4e4e7]" />
      <div className="mt-2 h-4 w-1/2 rounded-full bg-[#e4e4e7]" />
      <div className="mt-8 flex gap-3">
        <div className="h-11 w-36 rounded-full bg-[#d4d4d8]" />
        {!narrow && <div className="h-11 w-36 rounded-full bg-[#e4e4e7]" />}
      </div>
      <div className={cn("mt-[10%] grid gap-4", narrow ? "grid-cols-1" : "grid-cols-3")}>
        <div className="aspect-[4/3] rounded-xl bg-[#e4e4e7]" />
        {!narrow && <div className="aspect-[4/3] rounded-xl bg-[#e4e4e7]" />}
        {!narrow && <div className="aspect-[4/3] rounded-xl bg-[#e4e4e7]" />}
      </div>
    </div>
  );
}
