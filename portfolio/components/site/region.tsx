"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { RollingNumber } from "@/components/motion/rolling-number";
import { regionTimeZone, regions, setRegion, useRegion, zoneCity, type Region } from "@/lib/region";
import { formatAud, formatPrice } from "@/lib/site";
import { cn } from "@/lib/utils";

/* Prices are set in US dollars. Australian visitors see them converted at the day's rate. */

const RateContext = createContext<number | null>(null);

export function RateProvider({ rate, children }: { rate: number | null; children: ReactNode }) {
  return <RateContext.Provider value={rate}>{children}</RateContext.Provider>;
}

/** US dollars to Australian dollars, rounded to the nearest A$5 so it doesn't look falsely exact. */
export function toAud(usd: number, rate: number): number {
  return Math.max(5, Math.round((usd * rate) / 5) * 5);
}

/** The price for the visitor's region, plus the US amount it came from when it was converted. */
export function useLocalPrice(usd: number): { text: string; convertedFrom: string | null } {
  const region = useRegion();
  const rate = useContext(RateContext);
  if (region === "au" && rate) return { text: formatAud(toAud(usd, rate)), convertedFrom: `US${formatPrice(usd)}` };
  return { text: formatPrice(usd), convertedFrom: null };
}

/** A price in the visitor's currency: "$300" or "A$455". `rolling`: the digits roll into place. */
export function Money({ usd, className, rolling = false }: { usd: number; className?: string; rolling?: boolean }) {
  const { text } = useLocalPrice(usd);
  if (rolling) return <RollingNumber text={text} className={className} />;
  return <span className={className}>{text}</span>;
}

/** Under a converted price: "Converted from US$300 at today's rate". Nothing for US visitors. */
export function ConvertedNote({ usd, className }: { usd: number; className?: string }) {
  const { convertedFrom } = useLocalPrice(usd);
  if (!convertedFrom) return null;
  return <p className={className}>Converted from {convertedFrom} at today&apos;s rate</p>;
}

/** US / AU. Changes every price on the site and the footer clock. */
export function RegionSwitch({ className }: { className?: string }) {
  const region = useRegion();
  return (
    <div
      role="group"
      aria-label="Show prices and time for"
      className={cn("inline-flex shrink-0 rounded-full border border-line p-1", className)}
    >
      {(Object.keys(regions) as Region[]).map((r) => (
        <button
          key={r}
          type="button"
          aria-pressed={region === r}
          onClick={() => setRegion(r)}
          title={regions[r].name}
          className={cn(
            "flex h-9 min-w-11 items-center justify-center rounded-full px-3 text-sm transition-colors duration-150",
            region === r ? "bg-fg text-canvas" : "text-muted hover:text-fg",
          )}
        >
          {regions[r].label}
          <span className="sr-only"> ({regions[r].name})</span>
        </button>
      ))}
    </div>
  );
}

function subscribeMinute(cb: () => void) {
  let interval = 0;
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

/** "Sydney time: 9:41 PM": the visitor's own time zone if it's in their region, else the region's main city. */
export function RegionClock() {
  const region = useRegion();
  const minute = useSyncExternalStore(
    subscribeMinute,
    () => Math.floor(Date.now() / 60_000),
    () => null,
  );
  if (minute === null) return <p className="nums">&nbsp;</p>;
  const zone = regionTimeZone(region);
  let time: string;
  try {
    time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: zone }).format(
      new Date(minute * 60_000),
    );
  } catch {
    return null;
  }
  return (
    <p className="nums">
      {zoneCity(zone)} time: <time className="text-fg">{time}</time>
    </p>
  );
}
