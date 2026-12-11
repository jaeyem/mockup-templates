"use client";

import { AnimatePresence, m, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";

type Item = { slug: string; name: string; businessType: string; image: string; accent: string };

const HOLD_MS = 7000;

/** A browser frame that cross-fades from one template to the next, each scrolling slowly inside it. */
export function PreviewCycle({ templates }: { templates: Item[] }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const current = templates[index];

  useEffect(() => {
    if (reduce || templates.length < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % templates.length), HOLD_MS);
    return () => window.clearInterval(id);
  }, [reduce, templates.length]);

  if (!current) return null;

  return (
    <figure className="relative">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-16 opacity-40 blur-3xl transition-[background] duration-1000"
        style={{ background: `radial-gradient(50% 50% at 50% 50%, ${current.accent}55, transparent 70%)` }}
      />
      <div className="relative overflow-hidden rounded-card border border-line bg-canvas shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
        <div className="flex h-9 items-center gap-1.5 border-b border-line px-4">
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
        </div>
        <div className="shot-frame relative aspect-[16/11] overflow-hidden">
          <AnimatePresence initial={false}>
            <m.div
              key={current.slug}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9 }}
            >
              <div className="shot-scroll" style={{ ["--shot-duration" as string]: "18s" }}>
                <Image
                  src={current.image}
                  alt=""
                  width={1280}
                  height={5000}
                  sizes="(min-width: 1024px) 45vw, 1px"
                  className="h-auto w-full"
                  // Lazy, not preloaded: the panel is hidden below desktop width, and a lazy image there is never fetched.
                  loading="lazy"
                />
              </div>
            </m.div>
          </AnimatePresence>
        </div>
      </div>
      <figcaption className="mt-4 text-base text-muted">
        {current.name}, a template for {current.businessType.toLowerCase()} businesses
      </figcaption>
    </figure>
  );
}
