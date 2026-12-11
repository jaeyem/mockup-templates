"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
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

/** Minute ticks, shared by every clock on the page. Null on the server, so the first render matches. */
function subscribeMinute(cb: () => void) {
  let interval: number | undefined;
  const align = window.setTimeout(
    () => {
      cb();
      interval = window.setInterval(cb, 60_000);
    },
    60_000 - (Date.now() % 60_000),
  );
  return () => {
    window.clearTimeout(align);
    window.clearInterval(interval);
  };
}

/** "Our time: 9:41 PM (GMT+8)", in the studio's time zone from admin → Settings. */
export function LiveClock({ timeZone }: { timeZone: string }) {
  const now = useSyncExternalStore(
    subscribeMinute,
    () => Math.floor(Date.now() / 60_000),
    () => null,
  );
  let time = "";
  let offset = "";
  if (now !== null) {
    try {
      const date = new Date(now * 60_000);
      time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone }).format(date);
      offset =
        new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "shortOffset" })
          .formatToParts(date)
          .find((p) => p.type === "timeZoneName")?.value ?? "";
    } catch {
      return null;
    }
  }
  return (
    <p className="nums">
      Our time: <time className="text-fg">{time || "–"}</time>
      {offset && <span> ({offset})</span>}
    </p>
  );
}

/**
 * The oversized wordmark. Its letters rise into place, one after another, the first time the footer
 * comes into view. Without JavaScript, or with reduced motion, it's simply there.
 */
export function FooterWordmark({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // Already on screen: don't hide it.
    el.dataset.armed = "";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.shown = "";
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden className={cn("footer-wordmark @container", className)}>
      <p className="type-display flex overflow-y-clip pb-[0.05em] leading-[0.82] whitespace-nowrap">
        {[...text].map((ch, i) => (
          <span key={i} className="inline-block" style={{ "--i": i } as CSSProperties}>
            {ch === " " ? " " : ch}
          </span>
        ))}
      </p>
    </div>
  );
}
