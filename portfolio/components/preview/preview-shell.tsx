"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, m, useAnimate, useReducedMotion } from "motion/react";
import { ChevronDown, ChevronUp, Monitor, RotateCw, Smartphone, Tablet, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { VertexMark } from "@/components/site/logo";
import { ButtonLink } from "@/components/ui/button";
import { cameFromSite } from "@/lib/nav-history";
import { site } from "@/lib/site";
import { isHostedTemplateUrl, TEMPLATE_HOST_ORIGIN } from "@/lib/template-host";
import { cn } from "@/lib/utils";

type Device = "desktop" | "tablet" | "mobile";

const devices: { id: Device; label: string; Icon: typeof Monitor; width?: number; height?: number }[] = [
  { id: "desktop", label: "Desktop", Icon: Monitor },
  { id: "tablet", label: "Tablet", Icon: Tablet, width: 834, height: 1112 },
  { id: "mobile", label: "Mobile", Icon: Smartphone, width: 390, height: 844 },
];

/** If the demo page hasn't loaded by then, show the screenshot instead. */
const LOAD_TIMEOUT_MS = 8000;
/** The device switch only makes sense where a tablet frame fits. Smaller screens show the page as is. */
const WIDE_QUERY = "(min-width: 1024px)";

function useWide() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(WIDE_QUERY);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(WIDE_QUERY).matches,
    () => false,
  );
}

type Status = "loading" | "ready" | "failed";

/** Ask a template on the template host to (re)send template-ready. */
function sayHello(frame: HTMLIFrameElement | null) {
  try {
    frame?.contentWindow?.postMessage({ type: "viewer-hello" }, TEMPLATE_HOST_ORIGIN);
  } catch {
    /* frame went away */
  }
}

type Props = { slug: string; name: string; businessType: string; src: string; screenshot: string };

/** A template's demo page, full screen, with a slim bar to switch device size, use it, or close. */
export function PreviewShell({ slug, name, businessType, src, screenshot }: Props) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const wide = useWide();
  const [device, setDevice] = useState<Device>("desktop");
  const [barOpen, setBarOpen] = useState(true);
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);
  const showBar = useRef<HTMLButtonElement>(null);
  const hideBar = useRef<HTMLButtonElement>(null);
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const firstDevice = useRef(true);

  /** A template on the template host (another origin): it tells us when it's ready by postMessage. */
  const hosted = isHostedTemplateUrl(src);

  const active = wide ? device : "desktop";
  const spec = devices.find((d) => d.id === active)!;

  // Load watchdog. The iframe can finish before React attaches onLoad, so check its document too.
  useEffect(() => {
    const doc = frame.current?.contentDocument;
    if (doc?.readyState === "complete" && doc.location.href !== "about:blank") {
      setStatus("ready");
      return;
    }
    setStatus("loading");
    const timer = window.setTimeout(() => setStatus((s) => (s === "ready" ? s : "failed")), LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [attempt]);

  // Template host handshake. Its document can't be read from here, so the template posts
  // { type: "template-ready" } once its first screen is in, and answers { type: "viewer-hello" } with it.
  useEffect(() => {
    if (!hosted) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== TEMPLATE_HOST_ORIGIN || event.source !== frame.current?.contentWindow) return;
      if ((event.data as { type?: unknown } | null)?.type === "template-ready") setStatus("ready");
    };
    window.addEventListener("message", onMessage);
    // The frame may have loaded before this listener existed. A frame still on its blank start page has a
    // readable document; a loaded template's isn't readable, and then it's safe to ask it.
    if (frame.current && frame.current.contentDocument === null) sayHello(frame.current);
    return () => window.removeEventListener("message", onMessage);
  }, [hosted, attempt]);

  // A small settle when the device changes (transform and opacity only).
  useEffect(() => {
    if (firstDevice.current) {
      firstDevice.current = false;
      return;
    }
    if (reduce || !scope.current) return;
    animate(scope.current, { opacity: [0.4, 1], scale: [0.985, 1] }, { duration: 0.35, ease: [0.22, 1, 0.36, 1] });
  }, [active, animate, reduce, scope]);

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

  const framed = active !== "desktop";

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-canvas">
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

              {wide && (
                <div role="group" aria-label="Preview size" className="flex shrink-0 rounded-full bg-canvas p-1">
                  {devices.map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={device === id}
                      onClick={() => setDevice(id)}
                      className={cn(
                        "relative flex h-9 items-center gap-2 rounded-full px-3 text-sm transition-colors duration-150",
                        device === id ? "text-on-accent" : "text-muted hover:text-fg",
                      )}
                    >
                      {device === id && (
                        <m.span
                          layoutId="preview-device"
                          className="absolute inset-0 rounded-full bg-fg"
                          transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0.15, duration: 0.4 }}
                        />
                      )}
                      <Icon aria-hidden strokeWidth={2} className="relative size-4" />
                      <span className="relative">{label}</span>
                    </button>
                  ))}
                </div>
              )}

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

      {/* The stage. Desktop fills it; tablet and phone sit centred at their real width. */}
      <div
        className={cn(
          "flex min-h-0 flex-1 justify-center",
          framed ? "items-center overflow-auto p-4" : barOpen ? "px-2 pb-2 sm:px-3 sm:pb-3" : "",
        )}
      >
        <div
          ref={scope}
          className={cn(
            "relative shrink-0 overflow-hidden bg-white",
            framed
              ? "border-[10px] border-raised shadow-[0_30px_80px_-30px_rgb(0_0_0/0.9)] outline outline-1 outline-line"
              : "h-full w-full",
            framed && (active === "mobile" ? "rounded-[3rem]" : "rounded-[2rem]"),
            !framed && barOpen && "rounded-card border border-line",
          )}
          style={framed ? { width: spec.width! + 20, height: `min(${spec.height! + 20}px, 100%)` } : undefined}
        >
          <iframe
            key={attempt}
            ref={frame}
            src={src}
            title={`${name} template, live preview`}
            onLoad={() => {
              setStatus("ready");
              if (hosted) sayHello(frame.current);
            }}
            className={cn(
              "block h-full w-full transition-opacity duration-300",
              status === "ready" ? "opacity-100" : "opacity-0",
            )}
          />

          {status === "loading" && <Skeleton />}

          {status === "failed" && (
            <div className="absolute inset-0 flex flex-col bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-canvas px-4 py-3 text-base text-fg">
                <p>The live preview is taking too long to load, so this is a screenshot.</p>
                <button
                  type="button"
                  onClick={() => setAttempt((n) => n + 1)}
                  className="flex h-11 items-center gap-2 rounded-full border border-line-strong px-4 hover:border-fg"
                >
                  <RotateCw aria-hidden strokeWidth={2} className="size-4" />
                  Try again
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto">
                <Image
                  src={screenshot}
                  alt={`Screenshot of the ${name} template`}
                  width={1280}
                  height={5600}
                  sizes="100vw"
                  className="h-auto w-full"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <p className="sr-only" role="status">
        {status === "loading"
          ? "Loading the live preview."
          : status === "failed"
            ? "The live preview didn't load. Showing a screenshot instead."
            : `${name} is loaded. ${wide ? `Showing the ${active} size.` : ""}`}
      </p>
    </div>
  );
}

/** Roughly the shape of a small-business home page: a nav, a hero and two columns. */
function Skeleton() {
  return (
    <div aria-hidden className="absolute inset-0 animate-pulse bg-[#f4f4f5] p-[4%]">
      <div className="flex items-center justify-between">
        <div className="h-6 w-1/5 rounded-full bg-[#e4e4e7]" />
        <div className="hidden h-4 w-2/5 rounded-full bg-[#e4e4e7] sm:block" />
        <div className="h-9 w-1/6 rounded-full bg-[#e4e4e7]" />
      </div>
      <div className="mt-[8%] h-[7%] w-3/5 rounded-lg bg-[#e4e4e7]" />
      <div className="mt-4 h-[7%] w-2/5 rounded-lg bg-[#e4e4e7]" />
      <div className="mt-6 h-4 w-1/2 rounded-full bg-[#e4e4e7]" />
      <div className="mt-8 flex gap-3">
        <div className="h-11 w-36 rounded-full bg-[#d4d4d8]" />
        <div className="h-11 w-36 rounded-full bg-[#e4e4e7]" />
      </div>
      <div className="mt-[8%] grid grid-cols-3 gap-4">
        <div className="aspect-[4/3] rounded-xl bg-[#e4e4e7]" />
        <div className="aspect-[4/3] rounded-xl bg-[#e4e4e7]" />
        <div className="aspect-[4/3] rounded-xl bg-[#e4e4e7]" />
      </div>
    </div>
  );
}
