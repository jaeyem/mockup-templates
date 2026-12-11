"use client";

import { m, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { easeOut } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** One digit: a column of 0 to 9 behind a one-line window, moved to show `value`. */
function Digit({ value, order }: { value: number; order: number }) {
  return (
    <span className="relative inline-block h-[1lh] overflow-hidden">
      <m.span
        className="flex flex-col"
        initial={false}
        animate={{ y: `${value * -10}%` }}
        transition={{ duration: 0.9, ease: easeOut, delay: order * 0.045 }}
      >
        {Array.from({ length: 10 }, (_, n) => (
          <span key={n} className="block h-[1lh]">
            {n}
          </span>
        ))}
      </m.span>
    </span>
  );
}

/**
 * A number whose digits roll into place: from zero the first time it scrolls into view, and to the
 * new value whenever it changes (switching currency, say). It renders the real number on the server,
 * and only winds back to zero while it's still below the screen, so it never shows a wrong price.
 * Screen readers get the plain text. With reduced motion the digits change without rolling.
 */
export function RollingNumber({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const [wound, setWound] = useState(false);
  useEffect(() => {
    const el = ref.current;
    // Reads the layout once after mount: only an element still below the screen winds back.
    if (el && el.getBoundingClientRect().top > window.innerHeight) setWound(true);
  }, []);
  const zero = wound && !inView;
  const chars = [...text];
  let digit = 0;
  return (
    <span ref={ref} className={cn("inline-flex", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex">
        {chars.map((ch, i) => {
          // Keyed from the right, so "$1,200" and "A$1,850" line up digit for digit.
          const key = chars.length - i;
          if (!/\d/.test(ch)) return <span key={`c${key}`}>{ch}</span>;
          return <Digit key={`d${key}`} value={zero ? 0 : Number(ch)} order={digit++} />;
        })}
      </span>
    </span>
  );
}
