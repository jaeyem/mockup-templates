"use client";

import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, type Variants } from "motion/react";
import { useLenis } from "lenis/react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import type { Template } from "@/lib/db/schema";
import { duration, easeOut } from "@/lib/motion";
import { formatPrice } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Scroll distance per slide on desktop, as a fraction of the viewport height. */
const STEP = 0.8;

const pad = (n: number) => String(n).padStart(2, "0");

function Counter({ index, total, className }: { index: number; total: number; className?: string }) {
  return (
    <p className={cn("nums text-sm text-muted", className)} aria-hidden>
      <span className="text-fg">{pad(index + 1)}</span> / {pad(total)}
    </p>
  );
}

/** A browser frame whose screenshot scrolls slowly from top to bottom (only while `playing`). */
export function ScrollingShot({
  template,
  playing,
  sizes,
  priority = false,
  className,
}: {
  template: Pick<Template, "name" | "previewImage">;
  playing: boolean;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("overflow-hidden rounded-card border border-line bg-surface", className)}>
      <div className="flex items-center gap-1.5 border-b border-line px-4 py-3" aria-hidden>
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
      </div>
      <div className="shot-frame relative aspect-[16/10] overflow-hidden bg-raised">
        <Image
          src={template.previewImage}
          alt={`The ${template.name} template, full page`}
          width={1280}
          height={5600}
          sizes={sizes}
          priority={priority}
          className={cn("block h-auto w-full", playing && "shot-scroll")}
        />
      </div>
    </div>
  );
}

function Details({ t, headingLevel = 3 }: { t: Template; headingLevel?: 3 | 4 }) {
  const Heading = headingLevel === 3 ? "h3" : "h4";
  return (
    <>
      <p className="text-muted">{t.businessType}</p>
      <Heading className="type-heading mt-1 text-3xl">{t.name}</Heading>
      <p className="measure mt-3 text-muted">{t.description}</p>
      {t.features.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Features">
          {t.features.map((f) => (
            <li key={f}>
              <Tag>{f}</Tag>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 text-lg">
        <span className="text-muted">From </span>
        <span className="nums font-medium">{formatPrice(t.startingPrice)}</span>
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href={`/contact?template=${t.slug}`}>Use this template</ButtonLink>
        <ButtonLink href={`/templates/${t.slug}`} variant="secondary">
          Live preview
        </ButtonLink>
      </div>
    </>
  );
}

/* Desktop: the section pins and each scroll step changes the slide. */

const textVariants: Variants = {
  enter: (dir: number) => ({ opacity: 0, y: 48 * dir }),
  center: { opacity: 1, y: 0, transition: { duration: duration.base + 0.1, ease: easeOut } },
  exit: (dir: number) => ({ opacity: 0, y: -32 * dir, transition: { duration: duration.base, ease: easeOut } }),
};
const imageVariants: Variants = {
  enter: (dir: number) => ({ opacity: 0, y: 80 * dir, scale: 1 }),
  center: { opacity: 1, y: 0, scale: 1, transition: { duration: duration.slow, ease: easeOut, delay: 0.06 } },
  exit: (dir: number) => ({
    opacity: 0,
    y: -40 * dir,
    scale: 0.96,
    transition: { duration: duration.base + 0.1, ease: easeOut },
  }),
};

function Pinned({ templates }: { templates: Template[] }) {
  const total = templates.length;
  const track = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const current = useRef(0);

  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = Math.min(total - 1, Math.max(0, Math.round(v * (total - 1))));
    if (next !== current.current) {
      setDir(next > current.current ? 1 : -1);
      current.current = next;
      setIndex(next);
    }
  });

  /** Page scroll position at which slide i is shown. */
  const positionOf = useCallback((i: number) => {
    const el = track.current;
    if (!el) return 0;
    const top = el.getBoundingClientRect().top + window.scrollY;
    return top + i * STEP * window.innerHeight;
  }, []);

  const goTo = useCallback(
    (i: number) => {
      const y = positionOf(Math.min(total - 1, Math.max(0, i)));
      if (lenis) lenis.scrollTo(y, { duration: 0.9 });
      else window.scrollTo({ top: y, behavior: "smooth" });
    },
    [lenis, positionOf, total],
  );

  // Snapping: when scrolling stops inside the pinned range, settle on the nearest slide.
  // Outside the range nothing happens, so the page releases normally after the last slide.
  useEffect(() => {
    let timer: number | undefined;
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const first = positionOf(0);
        const last = positionOf(total - 1);
        const y = window.scrollY;
        if (y <= first + 2 || y >= last - 2) return;
        const step = STEP * window.innerHeight;
        const nearest = Math.round((y - first) / step);
        if (Math.abs(y - (first + nearest * step)) > 2) goTo(nearest);
      }, 140);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, [goTo, positionOf, total]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.key === "ArrowDown" || e.key === "ArrowRight") && index < total - 1) {
      e.preventDefault();
      goTo(index + 1);
    } else if ((e.key === "ArrowUp" || e.key === "ArrowLeft") && index > 0) {
      e.preventDefault();
      goTo(index - 1);
    }
  };

  const t = templates[index];

  return (
    <div ref={track} className="relative" style={{ height: `calc(100svh + ${(total - 1) * STEP * 100}svh)` }}>
      <div
        className="sticky top-0 flex h-svh items-center overflow-hidden pt-[var(--header-h)] outline-offset-[-6px]"
        role="region"
        aria-roledescription="carousel"
        aria-label="Templates. Use the up and down arrow keys to move between them."
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <p className="sr-only" aria-live="polite">
          Template {index + 1} of {total}: {t.name}, for {t.businessType}.
        </p>
        <div className="container-page grid h-full max-h-[52rem] items-center gap-10 py-8 lg:grid-cols-12">
          <div className="relative h-full lg:col-span-4">
            <AnimatePresence initial={false} custom={dir} mode="popLayout">
              <motion.div
                key={t.id}
                custom={dir}
                variants={textVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="flex h-full flex-col justify-center"
              >
                <Counter index={index} total={total} className="mb-6" />
                <Details t={t} />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="relative lg:col-span-7">
            <AnimatePresence initial={false} custom={dir} mode="popLayout">
              <motion.div key={t.id} custom={dir} variants={imageVariants} initial="enter" animate="center" exit="exit">
                <ScrollingShot template={t} playing sizes="(min-width: 1280px) 760px, 58vw" />
              </motion.div>
            </AnimatePresence>
          </div>
          <nav aria-label="Choose a template" className="hidden justify-self-end lg:col-span-1 lg:block">
            <ol className="flex flex-col items-center gap-1">
              {templates.map((x, i) => (
                <li key={x.id}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`${x.name}, ${x.businessType}`}
                    aria-current={i === index ? "true" : undefined}
                    className="group grid size-7 place-items-center rounded-full"
                  >
                    <span
                      className={cn(
                        "block w-1.5 rounded-full transition-[height,background-color] duration-300",
                        i === index ? "h-6 bg-accent" : "h-1.5 bg-line-strong group-hover:bg-fg",
                      )}
                    />
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </div>
    </div>
  );
}

/* Phones and tablets: a swipe stack with mandatory snapping. No pinning. */

function Stack({ templates }: { templates: Template[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      },
      { root: el, threshold: 0.6 },
    );
    el.querySelectorAll("[data-index]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={root}
      data-lenis-prevent
      className="h-[calc(100svh-var(--header-h))] snap-y snap-mandatory overflow-y-auto"
      aria-label="Templates. Swipe up for the next one."
      role="region"
      tabIndex={0}
    >
      {templates.map((t, i) => (
        <article
          key={t.id}
          data-index={i}
          className="container-page flex h-full snap-start flex-col justify-center gap-6 py-6"
          aria-label={`${t.name}, ${i + 1} of ${templates.length}`}
        >
          <Counter index={i} total={templates.length} />
          <ScrollingShot template={t} playing={i === active} sizes="(min-width: 768px) 90vw, 100vw" />
          <div>
            <p className="text-sm text-muted">{t.businessType}</p>
            <h3 className="type-heading mt-1 text-2xl">{t.name}</h3>
            <p className="mt-2 line-clamp-2 text-base text-muted">{t.description}</p>
            <p className="mt-3 text-base">
              <span className="text-muted">From </span>
              <span className="nums font-medium">{formatPrice(t.startingPrice)}</span>
            </p>
            <div className="mt-4 flex gap-3">
              <ButtonLink href={`/contact?template=${t.slug}`} className="flex-1">
                Use this
              </ButtonLink>
              <ButtonLink href={`/templates/${t.slug}`} variant="secondary" className="flex-1">
                Preview
              </ButtonLink>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

/* Reduced motion: a plain list. */

function List({ templates }: { templates: Template[] }) {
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
          <div className="mt-5">
            <Details t={t} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * The template viewer. Which version shows is decided by CSS media queries (not JavaScript),
 * so the server render and hydration always agree:
 * - reduced motion: a plain list
 * - below 1024px: a swipe stack
 * - 1024px and up: the pinned, scroll-driven carousel
 */
export function TemplateCarousel({ templates, totalCount }: { templates: Template[]; totalCount: number }) {
  const reduce = useReducedMotion();
  if (templates.length === 0) return null;
  return (
    <section aria-labelledby="templates-heading" id="templates" className="pt-[var(--section)]">
      <div className="container-page mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
        <div>
          <h2 id="templates-heading" className="type-heading text-4xl">
            Ready-made templates
          </h2>
          <p className="measure mt-4 text-muted">
            Pick a design that&apos;s already built. We add your name, photos and services, and you&apos;re live in
            about two weeks.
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
            All {totalCount} templates
          </Link>
        </div>
      </div>

      {reduce ? (
        <List templates={templates} />
      ) : (
        <>
          <div className="hidden motion-safe:lg:block">
            <Pinned templates={templates} />
          </div>
          <div className="hidden motion-safe:max-lg:block">
            <Stack templates={templates} />
          </div>
          <div className="hidden motion-reduce:block">
            <List templates={templates} />
          </div>
        </>
      )}
      <div id="after-templates" tabIndex={-1} className="outline-none" />
    </section>
  );
}
