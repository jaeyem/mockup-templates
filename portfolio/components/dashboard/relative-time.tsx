"use client";

import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
let timer: number | undefined;
let tick = 0;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    timer = window.setInterval(() => {
      tick++;
      listeners.forEach((l) => l());
    }, 60_000);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.clearInterval(timer);
  };
}

const rtf = typeof Intl !== "undefined" ? new Intl.RelativeTimeFormat("en", { numeric: "auto" }) : null;

export function relative(date: Date, now = Date.now()): string {
  const seconds = Math.round((date.getTime() - now) / 1000);
  const abs = Math.abs(seconds);
  if (abs < 45) return "just now";
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["minute", 60],
    ["hour", 3600],
    ["day", 86400],
    ["week", 604800],
    ["month", 2629800],
    ["year", 31557600],
  ];
  let unit: Intl.RelativeTimeFormatUnit = "minute";
  let size = 60;
  for (const [u, s] of units) {
    if (abs >= s) {
      unit = u;
      size = s;
    }
  }
  return rtf?.format(Math.round(seconds / size), unit) ?? date.toDateString();
}

const exact = (d: Date) => d.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });

/**
 * "2 hours ago", with the exact date and time on hover. The server sends the plain date (it doesn't know the
 * visitor's time zone); the browser swaps in the relative time and keeps it fresh every minute.
 */
export function RelativeTime({ date, className }: { date: Date | string; className?: string }) {
  const d = typeof date === "string" ? new Date(date) : date;
  const label = useSyncExternalStore(
    subscribe,
    () => `${tick}|${relative(d)}`,
    () => `0|${d.toISOString().slice(0, 10)}`,
  ).split("|")[1];
  const title = useSyncExternalStore(
    subscribe,
    () => exact(d),
    () => d.toISOString(),
  );
  return (
    <time dateTime={d.toISOString()} title={title} className={className}>
      {label}
    </time>
  );
}
