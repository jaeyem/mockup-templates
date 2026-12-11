"use client";

import {
  m,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import Image from "next/image";
import { useRef } from "react";

export type MarqueeItem = { src: string; alt: string };

/** Keeps `v` inside min..max, wrapping around like a clock. */
const wrap = (min: number, max: number, v: number) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

/**
 * A slow, continuous strip of screenshots that answers the scroll: scrolling down speeds it up, and
 * scrolling up runs it backwards for a moment before it eases back to its drift. The list is rendered
 * twice and wrapped at half its width, so the loop is seamless. Hovering slows it to a stop; it only
 * runs while on screen; with reduced motion it stands still. Decorative: the same work is linked
 * properly in the sections below, so the strip is hidden from screen readers.
 */
export function WorkMarquee({ items }: { items: MarqueeItem[] }) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root);
  const offset = useMotionValue(0); // percent of the doubled strip, 0 .. -50
  const x = useTransform(offset, (v) => `${v}%`);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  // Pixels a second of scrolling, as extra speed: 1000 px/s adds four times the drift.
  const boost = useTransform(velocity, [-1000, 0, 1000], [-4, 0, 4], { clamp: false });
  const hover = useSpring(1, { stiffness: 120, damping: 24 });
  const direction = useRef(1);

  // The drift: half the strip (one full set) every 7 seconds per screenshot.
  const drift = 50 / (Math.max(1, items.length) * 7000);

  useAnimationFrame((_, delta) => {
    if (reduce || !inView) return;
    const b = boost.get();
    if (b < 0) direction.current = -1;
    else if (b > 0) direction.current = 1;
    const step = direction.current * drift * delta * (1 + Math.abs(b)) * hover.get();
    offset.set(wrap(-50, 0, offset.get() - step));
  });

  if (items.length === 0) return null;
  const loop = [...items, ...items];
  return (
    <div
      ref={root}
      aria-hidden
      className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)] py-2"
      onPointerEnter={(e) => e.pointerType !== "touch" && hover.set(0)}
      onPointerLeave={() => hover.set(1)}
    >
      <m.ul className="flex w-max" style={{ x }}>
        {loop.map((item, i) => (
          <li
            key={`${item.src}-${i}`}
            // The gap sits after each item rather than between, so half the strip is exactly one set.
            className="relative mr-4 aspect-[16/10] w-[17rem] shrink-0 overflow-hidden rounded-card border border-line bg-surface md:mr-6 md:w-[24rem]"
          >
            <Image
              src={item.src}
              alt=""
              fill
              sizes="(min-width: 768px) 384px, 272px"
              className="object-cover object-top"
            />
          </li>
        ))}
      </m.ul>
    </div>
  );
}
