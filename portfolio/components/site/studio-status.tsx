"use client";

import { useSyncExternalStore } from "react";
import { studioHours, studioStatus } from "@/lib/studio-hours";
import { cn } from "@/lib/utils";

// A clock that ticks once a minute, shared by every reader.
const listeners = new Set<() => void>();
let now = 0;
let timer: number | undefined;
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    timer = window.setInterval(() => {
      now = Date.now();
      listeners.forEach((l) => l());
    }, 60_000);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      window.clearInterval(timer);
      timer = undefined;
    }
  };
}
const snapshot = () => (now ||= Date.now());
const serverSnapshot = () => 0;

/**
 * "We're online now" during the studio's working hours; otherwise when it's back, in the visitor's own
 * time. Shown only once the browser knows the time, and only when the studio's hours are set.
 */
export function StudioStatus({ className }: { className?: string }) {
  const time = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  if (!studioHours || !time) return null;
  const status = studioStatus(new Date(time), studioHours);
  const back =
    !status.open && status.opensAt
      ? new Intl.DateTimeFormat("en-US", { weekday: "long", hour: "numeric", minute: "2-digit" }).format(status.opensAt)
      : null;
  return (
    <p className={cn("flex items-center gap-2.5 text-base", className)} aria-live="polite">
      <span aria-hidden className={cn("size-2 shrink-0 rounded-full", status.open ? "bg-success" : "bg-line-strong")} />
      {status.open ? (
        <span>We&apos;re online now, so replies come quickly.</span>
      ) : (
        <span className="text-muted">
          We&apos;re offline right now{back ? `, back ${back} your time` : ""}. Send your message anyway.
        </span>
      )}
    </p>
  );
}
