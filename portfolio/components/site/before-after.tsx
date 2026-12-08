"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/components/motion/use-prefers-reduced-motion";

const copy = {
  heading: "What a customer sees when they look you up",
  before: {
    label: "Without a website",
    text: "They find your name and a phone number. The bakery down the street shows its menu and an order button, so that's where they go.",
  },
  after: {
    label: "With a website",
    text: "Your menu, your hours and an order button are right there in the results. They don't have to call. They just buy from you.",
  },
};

/**
 * Scroll-linked before/after. As the section scrolls past, the phone switches from the
 * "no website" search result to the "with a website" one. Reduced motion: both side by side.
 */
export function BeforeAfter() {
  const reduce = usePrefersReducedMotion();
  return reduce ? <StaticVersion /> : <ScrollVersion />;
}

function ScrollVersion() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // A handoff, not a crossfade: "before" leaves completely before "after" arrives.
  const before = useTransform(scrollYProgress, [0.36, 0.47], [1, 0]);
  const after = useTransform(scrollYProgress, [0.53, 0.64], [0, 1]);
  const afterY = useTransform(after, [0, 1], [24, 0]);
  const track = useTransform(scrollYProgress, [0.1, 0.9], [0, 1]);

  return (
    <section ref={ref} aria-labelledby="before-after-heading" className="relative h-[200vh]">
      <div className="sticky top-16 flex h-[calc(100dvh-4rem)] items-center py-6 md:top-[4.5rem] md:h-[calc(100dvh-4.5rem)] md:py-10">
        <div className="container-page grid w-full items-center gap-5 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-6">
            <h2 id="before-after-heading" className="type-display text-3xl sm:text-4xl md:text-5xl">
              {copy.heading}
            </h2>

            <div className="mt-4 h-1 w-full max-w-sm overflow-hidden rounded-full bg-steel-light md:mt-6" aria-hidden>
              <motion.div className="h-full origin-left bg-ink" style={{ scaleX: track }} />
            </div>

            <div className="relative mt-4 grid max-w-md text-base md:mt-6 md:text-lg">
              <Caption opacity={before} label={copy.before.label} text={copy.before.text} />
              <Caption opacity={after} label={copy.after.label} text={copy.after.text} tone="live" />
            </div>
          </div>

          <div className="md:col-span-5 md:col-start-8">
            {/* On phones the mockup takes its size from the viewport height so the whole panel fits. */}
            <Phone screenClassName="h-[min(46dvh,26rem)] md:h-auto">
              <motion.div className="absolute inset-0" style={{ opacity: before }}>
                <ResultsBefore />
              </motion.div>
              <motion.div className="absolute inset-0" style={{ opacity: after, y: afterY }}>
                <ResultsAfter />
              </motion.div>
            </Phone>
          </div>
        </div>
      </div>
    </section>
  );
}

function StaticVersion() {
  return (
    <section aria-labelledby="before-after-heading" className="container-page py-20 md:py-28">
      <h2 id="before-after-heading" className="type-display max-w-2xl text-4xl md:text-5xl">
        {copy.heading}
      </h2>
      <div className="mt-10 grid gap-10 md:grid-cols-2">
        {(["before", "after"] as const).map((key) => (
          <div key={key}>
            <p className={`font-semibold ${key === "after" ? "text-awning" : "text-slate"}`}>{copy[key].label}</p>
            <p className="mt-1 max-w-md">{copy[key].text}</p>
            <div className="mt-6 max-w-xs">
              <Phone>
                <div className="absolute inset-0">{key === "before" ? <ResultsBefore /> : <ResultsAfter />}</div>
              </Phone>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Caption({
  opacity,
  label,
  text,
  tone,
}: {
  opacity: MotionValue<number>;
  label: string;
  text: string;
  tone?: "live";
}) {
  return (
    <motion.div className="col-start-1 row-start-1" style={{ opacity }}>
      <p className={`font-semibold ${tone === "live" ? "text-awning" : "text-slate"}`}>{label}</p>
      <p className="mt-1">{text}</p>
    </motion.div>
  );
}

function Phone({ children, screenClassName = "" }: { children: ReactNode; screenClassName?: string }) {
  return (
    <div
      className={`mx-auto max-w-[19rem] rounded-[2.2rem] bg-ink p-2.5 shadow-[0_24px_48px_-24px_rgba(20,33,61,0.5)] ${screenClassName ? "w-fit md:w-full" : "w-full"}`}
    >
      <div
        className={`relative aspect-[9/16.5] overflow-hidden rounded-[1.7rem] bg-paper ${screenClassName}`}
        aria-hidden
      >
        {children}
      </div>
    </div>
  );
}

function SearchBar() {
  return (
    <div className="flex items-center gap-2 rounded-full border border-steel-light px-3 py-2 text-[0.8rem] text-slate">
      <svg viewBox="0 0 20 20" className="size-3.5 fill-none stroke-current stroke-2" aria-hidden>
        <circle cx="8.5" cy="8.5" r="5.5" />
        <path d="M13 13l4 4" strokeLinecap="round" />
      </svg>
      bakery near me
    </div>
  );
}

function Stars({ rating, count }: { rating: string; count: number }) {
  return (
    <p className="text-[0.75rem] text-slate">
      <span className="font-semibold text-ink">{rating}</span> <span className="text-signal-deep">★★★★★</span> ({count})
    </p>
  );
}

function Chip({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "go" | "missing" }) {
  const tones = {
    plain: "border-steel-light text-ink",
    go: "border-awning bg-awning text-paper",
    missing: "border-dashed border-steel text-slate",
  } as const;
  return (
    <span className={`rounded-full border px-2 py-0.5 text-[0.7rem] font-semibold ${tones[tone]}`}>{children}</span>
  );
}

function ResultsBefore() {
  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <SearchBar />
      <div className="rounded-lg border border-steel-light p-3">
        <p className="text-[0.95rem] font-semibold">Main Street Bakehouse</p>
        <Stars rating="4.4" count={58} />
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Chip tone="go">Order online</Chip>
          <Chip>Website</Chip>
          <Chip>Menu</Chip>
        </div>
      </div>
      <div className="rounded-lg border border-steel-light p-3">
        <p className="text-[0.95rem] font-semibold">Rosa&apos;s Bakery</p>
        <Stars rating="4.8" count={23} />
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Chip tone="missing">No website</Chip>
          <Chip tone="missing">Hours not listed</Chip>
          <Chip>Call</Chip>
        </div>
      </div>
      <div className="mt-auto space-y-2 opacity-60">
        <div className="h-2.5 w-3/4 rounded bg-steel-light" />
        <div className="h-2.5 w-1/2 rounded bg-steel-light" />
      </div>
    </div>
  );
}

function ResultsAfter() {
  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <SearchBar />
      <div className="rounded-lg border-2 border-awning p-3">
        <p className="text-[0.95rem] font-semibold">Rosa&apos;s Bakery</p>
        <Stars rating="4.8" count={23} />
        <p className="mt-1 text-[0.75rem] font-semibold text-awning">Open until 6pm</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <Chip tone="go">Order online</Chip>
          <Chip>Website</Chip>
          <Chip>Menu</Chip>
        </div>
      </div>
      <div className="flex-1 overflow-hidden rounded-lg bg-[#fff8ee] p-3 font-[ui-serif,Georgia,serif] text-[#3b2417]">
        <p className="text-[0.8rem] font-bold">Rosa&apos;s Bakery</p>
        <p className="mt-2 text-[1.05rem] leading-tight font-bold">Fresh bread from 5am, every day.</p>
        <span className="mt-2 inline-block rounded-full bg-[#7a3b1d] px-2.5 py-1 font-sans text-[0.7rem] font-semibold text-[#fff8ee]">
          Order for pickup
        </span>
        <ul className="mt-3 space-y-1 border-t border-[#ead9c3] pt-2 font-sans text-[0.72rem]">
          <li className="flex justify-between">
            <span>Pandesal, bag of 10</span>
            <span className="font-semibold">$5.00</span>
          </li>
          <li className="flex justify-between">
            <span>Ensaymada</span>
            <span className="font-semibold">$3.50</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
