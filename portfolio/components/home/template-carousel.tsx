"use client";

import { useLenis } from "lenis/react";
import { m, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { ButtonLink } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { LivePreviewLink } from "@/components/site/live-preview-link";
import { usePrefersReducedMotion } from "@/components/motion/use-prefers-reduced-motion";
import { Money } from "@/components/site/region";
import { cn } from "@/lib/utils";
import { ModeToggle, Odometer, TemplateFrame, type CarouselTemplate, type PreviewMode } from "./template-frame";

export type { CarouselTemplate } from "./template-frame";

/** The pinned deck runs at this size and up, when motion is allowed. Below it: the snap stack. */
const DECK_QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

function useMatches(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/* Curves for the deck. Each takes and returns 0..1. */
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const outCubic = (t: number) => 1 - (1 - t) ** 3;
const inQuad = (t: number) => t * t;
const inOutQuad = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const inOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
/** Progress through one stretch of a longer move: 0 before `start`, 1 after `start + length`. */
const span = (t: number, start: number, length: number) => clamp01((t - start) / length);

/**
 * One line of text that rises out of its own mask. Clipped top and bottom only, so focus rings and
 * descenders aren't cut at the sides; the padding keeps rings clear of the mask edge vertically.
 * The phone stack reveals these with CSS once a card is in view.
 */
function Line({ children, className, index }: { children: ReactNode; className?: string; index?: number }) {
  return (
    <div className="-my-2 overflow-x-visible overflow-y-clip py-2">
      <div className={cn("reveal-line", className)} style={{ "--i": index } as CSSProperties}>
        {children}
      </div>
    </div>
  );
}

/**
 * A line of the deck's text, tied to the scroll. `deck` is the position through the deck in slides
 * (1.5 is halfway from the second to the third). Lines leave upward one after another as their slide
 * goes, and rise into place, a little later and further apart, as it comes in.
 */
function DeckLine({
  deck,
  slide,
  index,
  children,
  className,
}: {
  deck: MotionValue<number>;
  slide: number;
  index: number;
  children: ReactNode;
  className?: string;
}) {
  const reveal = useTransform(deck, (p) => {
    if (p < slide) return outCubic(span(p - (slide - 1), 0.35 + index * 0.04, 0.4)) - 1; // -1 below .. 0 in place
    return inQuad(span(p - slide, index * 0.025, 0.3)); // 0 in place .. 1 gone above
  });
  const y = useTransform(reveal, (r) => `${r * -150}%`);
  const opacity = useTransform(reveal, (r) => 1 - Math.abs(r));
  return (
    <div className="-my-2 overflow-x-visible overflow-y-clip py-2">
      <m.div className={className} style={{ y, opacity }}>
        {children}
      </m.div>
    </div>
  );
}

function Price({ t }: { t: CarouselTemplate }) {
  return (
    <p className="text-lg">
      <span className="text-muted">From </span>
      <Money usd={t.startingPrice} className="nums font-medium" />
    </p>
  );
}

/* ───────────────────────── Desktop: the pinned deck ───────────────────────── */

/**
 * One slide's frame and glow, tied to the scroll. Coming in, the frame rises from below the stage,
 * tilted back, and lands flat. Going out, it sinks into the deck behind the next one: smaller, tilted
 * the other way, dimmed. One slide later it fades out of the stack altogether.
 */
function useSlideMotion(deck: MotionValue<number>, slide: number) {
  // -1 .. 0 while coming in, 0 .. 2 while going out and leaving the stack.
  const phase = useTransform(deck, (p) => (p < slide ? clamp01(p - (slide - 1)) - 1 : Math.min(2, p - slide)));
  const y = useTransform(phase, (f) => {
    if (f < 0) return `${120 * (1 - outCubic(f + 1))}%`;
    if (f <= 1) return `${-8 * inOutQuad(f)}%`;
    return `${-8 - 4 * span(f - 1, 0, 0.6)}%`;
  });
  const scale = useTransform(phase, (f) => {
    if (f < 0) return 0.94 + 0.06 * outCubic(f + 1);
    if (f <= 1) return 1 - 0.1 * inOutQuad(f);
    return 0.9 - 0.04 * span(f - 1, 0, 0.6);
  });
  const rotateX = useTransform(phase, (f) => (f < 0 ? -8 * (1 - outCubic(f + 1)) : 6 * inOutQuad(Math.min(1, f))));
  const opacity = useTransform(phase, (f) => {
    if (f < 0) return span(f + 1, 0, 0.25);
    if (f <= 1) return 1 - 0.6 * span(f, 0, 0.7);
    return 0.4 * (1 - span(f - 1, 0, 0.6));
  });
  // The glow behind it cross-fades with the next slide's (opacity only).
  const glow = useTransform(phase, (f) => (f < 0 ? span(f + 1, 0.2, 0.6) : 1 - span(f, 0.2, 0.6)));
  return { frame: { y, scale, rotateX, opacity }, glow };
}

function DeckSlide({
  t,
  i,
  total,
  deck,
  active,
  playing,
  showImage,
  mode,
  onMode,
}: {
  t: CarouselTemplate;
  i: number;
  total: number;
  deck: MotionValue<number>;
  active: number;
  playing: boolean;
  showImage: boolean;
  mode: PreviewMode;
  onMode: (mode: PreviewMode) => void;
}) {
  const { frame, glow } = useSlideMotion(deck, i);
  const isActive = i === active;
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`Template ${i + 1} of ${total}: ${t.name}`}
      inert={!isActive}
      // Only the slide in front takes clicks; the ones stacked behind it and those still moving don't.
      className={cn(
        "absolute inset-0 grid grid-cols-[minmax(0,30fr)_minmax(0,68fr)] content-center gap-x-[2.5vw]",
        !isActive && "pointer-events-none",
      )}
    >
      {/* Info: the number sits level with the top of the frame, the details with its bottom. */}
      <div className="flex min-h-0 flex-col justify-between gap-8 py-1">
        <p
          className={cn(
            "type-display flex items-baseline gap-3 text-[clamp(3.5rem,5.5vw,6rem)]",
            !isActive && "opacity-0",
          )}
        >
          <Odometer value={active + 1} />
          <span className="nums text-base font-normal tracking-normal text-muted" aria-hidden>
            / {String(total).padStart(2, "0")}
          </span>
        </p>
        <div className="space-y-4">
          <DeckLine deck={deck} slide={i} index={0} className="text-muted">
            {t.businessType}
          </DeckLine>
          <DeckLine deck={deck} slide={i} index={1}>
            <h3 className="type-heading text-[clamp(2rem,2.6vw,3rem)] text-balance">{t.name}</h3>
          </DeckLine>
          <DeckLine deck={deck} slide={i} index={2} className="line-clamp-3 text-muted">
            {t.description}
          </DeckLine>
          {t.features.length > 0 && (
            <div className="hidden xl:block">
              <DeckLine deck={deck} slide={i} index={3}>
                <ul className="flex flex-wrap gap-2" aria-label="Features">
                  {t.features.slice(0, 4).map((f) => (
                    <li key={f}>
                      <Tag>{f}</Tag>
                    </li>
                  ))}
                </ul>
              </DeckLine>
            </div>
          )}
          <DeckLine deck={deck} slide={i} index={4}>
            <Price t={t} />
          </DeckLine>
          <DeckLine deck={deck} slide={i} index={5}>
            <div className="relative z-10 flex flex-wrap gap-3 pt-1">
              <ButtonLink href={`/contact?template=${t.slug}`}>Use this template</ButtonLink>
              <LivePreviewLink template={t} />
            </div>
          </DeckLine>
          {t.mobilePreviewImage && (
            <DeckLine deck={deck} slide={i} index={6}>
              <ModeToggle mode={mode} onChange={onMode} />
            </DeckLine>
          )}
        </div>
      </div>

      {/* Frame, with its glow behind it. Perspective for the deck tilt. */}
      <div className="relative flex items-center" style={{ perspective: 1600 }}>
        <m.div
          aria-hidden
          className="pointer-events-none absolute -inset-x-[18%] -inset-y-[9%] [mask-image:linear-gradient(to_bottom,transparent,#000_18%,#000_82%,transparent)]"
          style={{
            opacity: glow,
            background: `radial-gradient(closest-side, ${t.accentColor}3d 0%, ${t.accentColor}17 50%, transparent 100%)`,
          }}
        />
        <m.div
          className="relative flex aspect-[1.47] w-[min(100%,calc((100svh-var(--header-h)-7rem)*1.47))] justify-center"
          style={frame}
        >
          <TemplateFrame
            t={t}
            mode={mode}
            playing={playing}
            showImage={showImage}
            eager
            interactive
            morph={isActive}
            sizes={{ desktop: "(min-width: 1680px) 1100px, 64vw", mobile: "300px" }}
          />
        </m.div>
      </div>
    </div>
  );
}

/**
 * A tall track with a sticky stage inside it: one screen of scrolling per template. The scroll position
 * through the track drives every slide's motion, and the deck settles on a template when scrolling stops.
 */
function Deck({ templates }: { templates: CarouselTemplate[] }) {
  const total = templates.length;
  const enabled = useMatches(DECK_QUERY);
  const lenis = useLenis();
  const track = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const inViewRef = useRef(false);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(() => new Set([0, 1]));
  const [mode, setMode] = useState<PreviewMode>("desktop");

  const { scrollY, scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const raw = useTransform(scrollYProgress, (v) => v * (total - 1));
  // A little weight on top of Lenis, so the deck trails the wheel slightly and lands softly.
  const deck = useSpring(raw, { stiffness: 260, damping: 34, restDelta: 0.0005 });
  // The first reading (say, after a reload halfway down) jumps there instead of flying through every slide.
  const measured = useRef(false);
  useMotionValueEvent(raw, "change", (v) => {
    if (measured.current) return;
    measured.current = true;
    deck.jump(v);
  });

  useMotionValueEvent(deck, "change", (v) => {
    const i = Math.max(0, Math.min(total - 1, Math.round(v)));
    if (i === activeRef.current) return;
    activeRef.current = i;
    setActive(i);
    setLoaded((prev) => {
      const want = [i - 1, i, i + 1, i + 2].filter((n) => n >= 0 && n < total);
      if (want.every((n) => prev.has(n))) return prev;
      return new Set([...prev, ...want]);
    });
  });

  // In view: the stage is pinned (the track covers the whole screen).
  const checkInView = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const pinned = r.height > 0 && r.top <= 1 && r.bottom >= window.innerHeight - 1;
    if (pinned === inViewRef.current) return;
    inViewRef.current = pinned;
    setInView(pinned);
  }, []);
  useMotionValueEvent(scrollY, "change", checkInView);
  useEffect(checkInView, [checkInView, enabled]);

  /** Where the page sits when slide `i` is in front. */
  const slideTop = useCallback(
    (i: number) => {
      const el = track.current!;
      const distance = el.offsetHeight - window.innerHeight;
      return (
        window.scrollY + el.getBoundingClientRect().top + (Math.max(0, Math.min(total - 1, i)) / (total - 1)) * distance
      );
    },
    [total],
  );

  const goTo = useCallback(
    (i: number) => {
      if (!track.current) return;
      if (lenis) lenis.scrollTo(slideTop(i), { duration: 1.1 });
      else window.scrollTo({ top: slideTop(i), behavior: "smooth" });
    },
    [lenis, slideTop],
  );

  // Settle on a template once scrolling stops. Moving a fifth of the way in one direction commits to the
  // next template that way; smaller moves settle back. The direction comes from Lenis.
  useEffect(() => {
    if (!lenis || !enabled) return;
    let timer: number | undefined;
    const settle = () => {
      const el = track.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const distance = el.offsetHeight - window.innerHeight;
      if (r.top > 0.5 || -r.top > distance - 0.5) return; // not pinned, or at either end
      const x = (-r.top / distance) * (total - 1);
      const base = Math.floor(x);
      const frac = x - base;
      if (frac < 0.002 || frac > 0.998) return;
      const dir = lenis.direction;
      const target =
        dir > 0 ? (frac > 0.2 ? base + 1 : base) : dir < 0 ? (frac < 0.8 ? base : base + 1) : Math.round(x);
      lenis.scrollTo(slideTop(target), {
        duration: 0.3 + 0.4 * Math.min(1, Math.abs(target - x)),
        easing: inOutCubic,
      });
    };
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, 90);
    };
    lenis.on("scroll", onScroll);
    return () => {
      window.clearTimeout(timer);
      lenis.off("scroll", onScroll);
    };
  }, [lenis, enabled, total, slideTop]);

  // ↑ ↓ PageUp PageDown step through the deck while it's pinned; at either end the page scrolls on.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!inViewRef.current || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select, [contenteditable]")) return;
      const step =
        e.key === "ArrowDown" || e.key === "PageDown" ? 1 : e.key === "ArrowUp" || e.key === "PageUp" ? -1 : 0;
      const next = activeRef.current + step;
      if (!step || next < 0 || next >= total) return;
      e.preventDefault();
      goTo(next);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, total]);

  const fill = useTransform(deck, (v) => v / (total - 1));
  const current = templates[active];

  return (
    <div ref={track} className="relative" style={{ height: `calc(100svh + ${total - 1} * 100vh)` }}>
      <div
        className="sticky top-0 h-svh overflow-hidden"
        role="region"
        aria-roledescription="carousel"
        aria-label="Ready-made templates. Use the up and down arrow keys to move between them."
      >
        <p className="sr-only" aria-live="polite">
          Template {active + 1} of {total}: {current.name}, for {current.businessType}.
        </p>
        <div className="mx-auto flex h-full w-[min(94vw,105rem)] gap-[clamp(1rem,2vw,2.5rem)] pt-[var(--header-h)] pb-6">
          <div className="relative min-w-0 flex-1">
            {templates.map((t, i) => (
              <DeckSlide
                key={t.id}
                t={t}
                i={i}
                total={total}
                deck={deck}
                active={active}
                playing={enabled && inView && i === active}
                showImage={enabled && loaded.has(i)}
                mode={mode}
                onMode={setMode}
              />
            ))}
          </div>

          {/* Progress rail */}
          <nav aria-label="Choose a template" className="flex w-8 shrink-0 items-center justify-center">
            <div className="relative">
              <span
                aria-hidden
                className="pointer-events-none absolute top-3.5 bottom-3.5 left-[calc(50%-0.5px)] w-px bg-line"
              />
              <m.span
                aria-hidden
                className="pointer-events-none absolute top-3.5 bottom-3.5 left-[calc(50%-0.5px)] w-px origin-top bg-fg"
                style={{ scaleY: fill }}
              />
              <ol className="relative flex flex-col gap-1.5">
                {templates.map((x, i) => (
                  <li key={x.id}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-label={`Template ${i + 1}: ${x.name}, ${x.businessType}`}
                      aria-current={i === active ? "true" : undefined}
                      className="group grid size-7 place-items-center rounded-full"
                    >
                      <span
                        className={cn(
                          "block size-2 rounded-full border transition-[scale,background-color,border-color] duration-300 ease-[var(--ease-out)]",
                          i === active
                            ? "scale-[1.8]"
                            : i < active
                              ? "border-fg bg-fg group-hover:scale-125"
                              : "border-line-strong bg-canvas group-hover:scale-125 group-hover:border-fg",
                        )}
                        style={
                          i === active ? { backgroundColor: x.accentColor, borderColor: x.accentColor } : undefined
                        }
                      />
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────── Phones and tablets: a native snap stack ───────────────────── */

function Stack({ templates }: { templates: CarouselTemplate[] }) {
  const total = templates.length;
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const cards = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const card = e.target as HTMLElement;
          card.dataset.shown = "";
          setActive(Number(card.dataset.index));
        }
      },
      { root: el, threshold: 0.6 },
    );
    el.querySelectorAll("[data-index]").forEach((card) => cards.observe(card));
    const section = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.5 });
    section.observe(el);
    return () => {
      cards.disconnect();
      section.disconnect();
    };
  }, []);

  return (
    <div className="relative">
      <p
        aria-hidden
        className={cn(
          "nums pointer-events-none absolute top-3 right-[4vw] z-10 flex items-center gap-1.5 rounded-full border border-line bg-canvas/80 px-3 py-1.5 text-sm backdrop-blur transition-opacity duration-300",
          inView ? "opacity-100" : "opacity-0",
        )}
      >
        <Odometer value={active + 1} className="text-fg" />
        <span className="text-muted">/ {String(total).padStart(2, "0")}</span>
      </p>
      <p className="sr-only" aria-live="polite">
        Template {active + 1} of {total}: {templates[active].name}.
      </p>
      <div
        ref={root}
        data-lenis-prevent
        data-hides-mobile-cta
        className="h-[calc(100svh-var(--header-h))] snap-y snap-mandatory overflow-y-auto overscroll-y-contain"
        role="region"
        aria-roledescription="carousel"
        aria-label="Ready-made templates. Swipe up for the next one."
        tabIndex={0}
      >
        {templates.map((t, i) => (
          <div
            key={t.id}
            data-index={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`Template ${i + 1} of ${total}: ${t.name}`}
            className="container-page flex h-[85svh] snap-start flex-col justify-center gap-6 py-4"
          >
            <div className="relative flex h-[50svh] justify-center">
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-x-[20%] -inset-y-[6%]"
                style={{
                  background: `radial-gradient(closest-side, ${t.accentColor}40 0%, ${t.accentColor}14 50%, transparent 100%)`,
                }}
              />
              <TemplateFrame
                t={t}
                mode="mobile"
                playing={inView && i === active}
                showImage
                eager={Math.abs(i - active) <= 1}
                sizes={{ desktop: "92vw", mobile: "260px" }}
              />
            </div>
            <div className="space-y-2">
              <Line index={0} className="text-sm text-muted">
                {t.businessType}
              </Line>
              <Line index={1}>
                <h3 className="type-heading text-3xl">{t.name}</h3>
              </Line>
              <Line index={2}>
                <Price t={t} />
              </Line>
              <Line index={3}>
                <div className="relative z-10 flex gap-3 pt-2">
                  <ButtonLink href={`/contact?template=${t.slug}`} className="flex-1">
                    Use this template
                  </ButtonLink>
                  <LivePreviewLink template={t} label="Preview" className="flex-1" />
                </div>
              </Line>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────── Reduced motion: a plain list ───────────────────── */

function List({ templates }: { templates: CarouselTemplate[] }) {
  return (
    <ul className="container-page grid gap-x-8 gap-y-14 md:grid-cols-2">
      {templates.map((t) => (
        <li key={t.id}>
          <div className="relative aspect-[16/10] overflow-hidden rounded-card border border-line bg-surface">
            <Image
              src={t.previewImage}
              alt={`The ${t.name} template`}
              fill
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-cover object-top"
            />
          </div>
          <p className="mt-5 text-muted">{t.businessType}</p>
          <h3 className="type-heading mt-1 text-3xl">{t.name}</h3>
          <p className="measure mt-3 text-muted">{t.description}</p>
          <div className="mt-4">
            <Price t={t} />
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <ButtonLink href={`/contact?template=${t.slug}`}>Use this template</ButtonLink>
            <LivePreviewLink template={t} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * The template showcase. Which version shows is decided by CSS media queries, so the server render
 * and hydration agree; the deck's scroll animation only switches on where it's shown.
 * - 1024px and up: the pinned deck
 * - below 1024px: a swipe stack
 * - reduced motion: a plain list
 */
export function TemplateCarousel({ templates, totalCount }: { templates: CarouselTemplate[]; totalCount: number }) {
  // Hydration-safe: the server renders all three versions (CSS shows the right one); once the client
  // knows the visitor wants reduced motion, the deck and stack are dropped.
  const reduce = usePrefersReducedMotion();
  if (templates.length === 0) return null;
  const single = templates.length === 1;
  return (
    <section aria-labelledby="templates-heading" id="templates" className="pt-[var(--section)]">
      <div className="container-page mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 lg:mb-0">
        <div>
          <h2 id="templates-heading" className="type-heading max-w-[18ch] text-4xl">
            Ready-made templates for your business
          </h2>
          <p className="measure mt-4 text-lg text-muted">
            Pick a design, we add your details, and you&apos;re live in about two weeks.
          </p>
        </div>
        <div className="flex gap-6 text-base">
          <Link href="#after-templates" className="text-muted underline-offset-4 hover:text-fg hover:underline">
            Skip templates
          </Link>
          <Link
            href="/templates"
            className="underline decoration-line-strong underline-offset-[6px] hover:decoration-accent"
          >
            Browse all {totalCount} templates
          </Link>
        </div>
      </div>

      {reduce || single ? (
        <div className="pt-10">
          <List templates={templates} />
        </div>
      ) : (
        <>
          <div className="hidden motion-safe:lg:block">
            <Deck templates={templates} />
          </div>
          <div className="hidden motion-safe:max-lg:block">
            <Stack templates={templates} />
          </div>
          <div className="hidden pt-10 motion-reduce:block">
            <List templates={templates} />
          </div>
        </>
      )}
      <div id="after-templates" tabIndex={-1} className="outline-none" />
    </section>
  );
}
