"use client";

import { Check, Copy } from "lucide-react";
import { m } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { easeOut, staggerChildren } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** The email address with a Copy button that confirms with "Copied". */
export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  };

  return (
    <div className="flex flex-wrap items-center gap-x-2">
      <a
        href={`mailto:${email}`}
        className="flex min-h-11 items-center text-fg underline decoration-line-strong underline-offset-[6px] transition-colors hover:decoration-accent"
      >
        {email}
      </a>
      <button
        type="button"
        onClick={copy}
        className="flex h-11 items-center gap-1.5 rounded-full px-3 text-sm text-muted transition-colors hover:bg-raised hover:text-fg"
      >
        {state === "copied" ? (
          <Check aria-hidden strokeWidth={2} className="size-4 text-success" />
        ) : (
          <Copy aria-hidden strokeWidth={2} className="size-4" />
        )}
        <span aria-hidden>{state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : "Copy"}</span>
        <span className="sr-only">Copy the email address</span>
      </button>
      <span className="sr-only" role="status">
        {state === "copied"
          ? "Email address copied."
          : state === "failed"
            ? "Couldn't copy. Select the address instead."
            : ""}
      </span>
    </div>
  );
}
const letter = {
  hidden: { y: "105%", opacity: 0 },
  shown: { y: "0%", opacity: 1, transition: { duration: 1.1, ease: easeOut } },
};

/**
 * The oversized wordmark. Its letters rise into place, one after another, the first time the footer
 * comes into view; with reduced motion they fade in instead. Without JavaScript, or when the footer is
 * already on screen at load, it's simply there.
 */
export function FooterWordmark({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const el = ref.current;
    // Reads the layout once after mount: only a wordmark still below the screen is hidden for its entrance.
    if (el && el.getBoundingClientRect().top >= window.innerHeight) setArmed(true);
  }, []);

  return (
    <div ref={ref} aria-hidden className={cn("footer-wordmark @container", className)}>
      {/* Remounted once armed, so it starts from the hidden state. */}
      <m.p
        key={armed ? "armed" : "still"}
        className="type-display flex overflow-y-clip pb-[0.05em] leading-[0.82] whitespace-nowrap"
        variants={staggerChildren(0.055)}
        initial={armed ? "hidden" : false}
        whileInView="shown"
        viewport={{ once: true, amount: 0.35 }}
      >
        {[...text].map((ch, i) => (
          <m.span key={i} className="inline-block" variants={letter}>
            {ch === " " ? " " : ch}
          </m.span>
        ))}
      </m.p>
    </div>
  );
}
