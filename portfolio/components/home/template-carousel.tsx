"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "lenis/react";
import { useReducedMotion } from "motion/react";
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
import { formatPrice } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ModeToggle, Odometer, TemplateFrame, type CarouselTemplate, type PreviewMode } from "./template-frame";

export type { CarouselTemplate } from "./template-frame";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, useGSAP);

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

/**
 * One line of text that rises out of its own mask. Clipped top and bottom only, so focus rings and
 * descenders aren't cut at the sides; the padding keeps rings clear of the mask edge vertically.
 */
function Line({ children, className, index }: { children: ReactNode; className?: string; index?: number }) {
  return (
    <div className="-my-2 overflow-x-visible overflow-y-clip py-2">
      <div data-line className={cn("reveal-line", className)} style={{ "--i": index } as CSSProperties}>
        {children}
      </div>
    </div>
  );
}

function Price({ t }: { t: CarouselTemplate }) {
  return (
    <p className="text-lg">
      <span className="text-muted">From </span>
      <span className="nums font-medium">{formatPrice(t.startingPrice)}</span>
    </p>
  );
}

/* ───────────────────────── Desktop: the pinned deck ───────────────────────── */

function Deck({ templates }: { templates: CarouselTemplate[] }) {
  const total = templates.length;
  const enabled = useMatches(DECK_QUERY);
  const lenis = useLenis();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const activeRef = useRef(0);
  const inViewRef = useRef(false);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(() => new Set([0, 1]));
  const [mode, setMode] = useState<PreviewMode>("desktop");

  // Lenis moves the page; ScrollTrigger reads the position on the same frame.
  const lenisRef = useRef(lenis);
  useEffect(() => {
    lenisRef.current = lenis;
    if (!lenis) return;
    const update = () => ScrollTrigger.update();
    lenis.on("scroll", update);
    return () => lenis.off("scroll", update);
  }, [lenis]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DECK_QUERY, () => {
        const el = root.current!;
        const slides = gsap.utils.toArray<HTMLElement>("[data-slide]", el);
        const frames = slides.map((s) => s.querySelector<HTMLElement>("[data-frame]")!);
        const glows = slides.map((s) => s.querySelector<HTMLElement>("[data-glow]")!);
        const lines = slides.map((s) => gsap.utils.toArray<HTMLElement>(s.querySelectorAll("[data-line]")));
        const fill = el.querySelector<HTMLElement>("[data-rail-fill]")!;

        gsap.set(frames.slice(1), { yPercent: 120, scale: 0.94, rotateX: -8, autoAlpha: 0 });
        gsap.set(glows.slice(1), { autoAlpha: 0 });
        gsap.set(lines.slice(1).flat(), { yPercent: 150, autoAlpha: 0 });
        gsap.set(fill, { scaleY: 0, transformOrigin: "50% 0%" });
        el.dataset.ready = "";

        // One unit of timeline per slide change; the whole deck is (total - 1) units long.
        const tl = gsap.timeline({ defaults: { ease: "none" } });
        for (let i = 1; i < total; i++) {
          const at = i - 1;
          // Outgoing: slides under the deck.
          tl.to(frames[i - 1], { scale: 0.9, yPercent: -8, rotateX: 6, ease: "power2.inOut", duration: 1 }, at);
          tl.to(frames[i - 1], { autoAlpha: 0.4, duration: 0.7 }, at);
          if (i >= 2) tl.to(frames[i - 2], { autoAlpha: 0, scale: 0.86, yPercent: -12, duration: 0.6 }, at);
          tl.to(lines[i - 1], { yPercent: -150, autoAlpha: 0, duration: 0.3, stagger: 0.025, ease: "power2.in" }, at);
          // Incoming: rises from below and lands.
          tl.to(frames[i], { autoAlpha: 1, duration: 0.25 }, at);
          tl.to(frames[i], { yPercent: 0, scale: 1, rotateX: 0, ease: "power3.out", duration: 1 }, at);
          tl.to(lines[i], { yPercent: 0, autoAlpha: 1, duration: 0.4, stagger: 0.04, ease: "power3.out" }, at + 0.35);
          // Ambient glow cross-fades (opacity only).
          tl.to(glows[i - 1], { autoAlpha: 0, duration: 0.6 }, at + 0.2);
          tl.to(glows[i], { autoAlpha: 1, duration: 0.6 }, at + 0.2);
        }
        tl.to(fill, { scaleY: 1, duration: total - 1 }, 0);

        trigger.current = ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: () => `+=${(total - 1) * window.innerHeight}`,
          pin: true,
          anticipatePin: 1,
          scrub: 0.8,
          animation: tl,
          invalidateOnRefresh: true,
          snap: {
            // Commit to the next slide once the visitor has moved a fifth of the way in that direction;
            // smaller moves settle back. The direction comes from Lenis: ScrollTrigger's own reading can
            // flip on the last sub-pixel steps of Lenis' easing and send the deck back a slide.
            snapTo: (value) => {
              const x = value * (total - 1);
              const base = Math.floor(x);
              const frac = x - base;
              const dir = lenisRef.current?.direction ?? 0;
              const target =
                dir > 0 ? (frac > 0.2 ? base + 1 : base) : dir < 0 ? (frac < 0.8 ? base : base + 1) : Math.round(x);
              return Math.max(0, Math.min(total - 1, target)) / (total - 1);
            },
            directional: false,
            duration: { min: 0.3, max: 0.7 },
            ease: "power3.inOut",
            delay: 0.05,
          },
          onUpdate: (self) => {
            const i = Math.round(self.progress * (total - 1));
            if (i === activeRef.current) return;
            activeRef.current = i;
            setActive(i);
            setLoaded((prev) => {
              const want = [i - 1, i, i + 1, i + 2].filter((n) => n >= 0 && n < total);
              if (want.every((n) => prev.has(n))) return prev;
              return new Set([...prev, ...want]);
            });
          },
          onToggle: (self) => {
            inViewRef.current = self.isActive;
            setInView(self.isActive);
          },
        });

        return () => {
          trigger.current = null;
          delete el.dataset.ready;
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [total] },
  );

  const goTo = useCallback(
    (i: number) => {
      const st = trigger.current;
      if (!st) return;
      const target = st.start + (Math.max(0, Math.min(total - 1, i)) / (total - 1)) * (st.end - st.start);
      if (lenis) lenis.scrollTo(target, { duration: 1.1 });
      else window.scrollTo({ top: target, behavior: "smooth" });
    },
    [lenis, total],
  );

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

  const current = templates[active];

  return (
    // The pin wraps this element in a spacer, so it gets a parent of its own.
    <div>
      <div
        ref={root}
        className="tc-stage relative h-svh overflow-hidden"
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
              <div
                key={t.id}
                data-slide
                role="group"
                aria-roledescription="slide"
                aria-label={`Template ${i + 1} of ${total}: ${t.name}`}
                inert={i !== active}
                // Only the slide in front takes clicks; the ones stacked behind it and those still moving don't.
                className={cn(
                  "tc-slide absolute inset-0 grid grid-cols-[minmax(0,30fr)_minmax(0,68fr)] content-center gap-x-[2.5vw]",
                  i !== active && "pointer-events-none",
                )}
              >
                {/* Info: the number sits level with the top of the frame, the details with its bottom. */}
                <div className="flex min-h-0 flex-col justify-between gap-8 py-1">
                  <p
                    className={cn(
                      "type-display flex items-baseline gap-3 text-[clamp(3.5rem,5.5vw,6rem)]",
                      i !== active && "opacity-0",
                    )}
                  >
                    <Odometer value={active + 1} />
                    <span className="nums text-base font-normal tracking-normal text-muted" aria-hidden>
                      / {String(total).padStart(2, "0")}
                    </span>
                  </p>
                  <div className="space-y-4">
                    <Line className="text-muted">{t.businessType}</Line>
                    <Line>
                      <h3 className="type-heading text-[clamp(2rem,2.6vw,3rem)] text-balance">{t.name}</h3>
                    </Line>
                    <Line className="line-clamp-3 text-muted">{t.description}</Line>
                    {t.features.length > 0 && (
                      <div className="hidden xl:block">
                        <Line>
                          <ul className="flex flex-wrap gap-2" aria-label="Features">
                            {t.features.slice(0, 4).map((f) => (
                              <li key={f}>
                                <Tag>{f}</Tag>
                              </li>
                            ))}
                          </ul>
                        </Line>
                      </div>
                    )}
                    <Line>
                      <Price t={t} />
                    </Line>
                    <Line>
                      <div className="relative z-10 flex flex-wrap gap-3 pt-1">
                        <ButtonLink href={`/contact?template=${t.slug}`}>Use this template</ButtonLink>
                        <LivePreviewLink template={t} />
                      </div>
                    </Line>
                    {t.mobilePreviewImage && (
                      <Line>
                        <ModeToggle mode={mode} onChange={setMode} />
                      </Line>
                    )}
                  </div>
                </div>

                {/* Frame, with its glow behind it. Perspective for the deck tilt. */}
                <div className="relative flex items-center" style={{ perspective: 1600 }}>
                  <div
                    data-glow
                    aria-hidden
                    className="pointer-events-none absolute -inset-x-[18%] -inset-y-[9%] [mask-image:linear-gradient(to_bottom,transparent,#000_18%,#000_82%,transparent)]"
                    style={{
                      background: `radial-gradient(closest-side, ${t.accentColor}3d 0%, ${t.accentColor}17 50%, transparent 100%)`,
                    }}
                  />
                  <div
                    data-frame
                    className="relative flex aspect-[1.47] w-[min(100%,calc((100svh-var(--header-h)-7rem)*1.47))] justify-center"
                  >
                    <TemplateFrame
                      t={t}
                      mode={mode}
                      playing={enabled && inView && i === active}
                      showImage={enabled && loaded.has(i)}
                      eager
                      interactive
                      morph={i === active}
                      sizes={{ desktop: "(min-width: 1680px) 1100px, 64vw", mobile: "300px" }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Progress rail */}
          <nav aria-label="Choose a template" className="flex w-8 shrink-0 items-center justify-center">
            <div className="relative">
              <span
                aria-hidden
                className="pointer-events-none absolute top-3.5 bottom-3.5 left-[calc(50%-0.5px)] w-px bg-line"
              />
              <span
                aria-hidden
                data-rail-fill
                className="pointer-events-none absolute top-3.5 bottom-3.5 left-[calc(50%-0.5px)] w-px bg-fg"
                style={{ transform: "scaleY(0)", transformOrigin: "50% 0%" }}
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
  const reduce = useReducedMotion();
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
