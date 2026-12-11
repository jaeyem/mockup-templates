import { useSyncExternalStore } from "react";

/**
 * The visitor's region: United States or Australia. It picks the currency prices are shown in and the
 * time zone of the footer clock. The first guess comes from the browser's time zone; a choice made with
 * the region switch is kept in localStorage (on this device only, never sent anywhere).
 */
export type Region = "us" | "au";

export const regions: Record<Region, { label: string; name: string; fallbackZone: string }> = {
  us: { label: "US", name: "United States", fallbackZone: "America/New_York" },
  au: { label: "AU", name: "Australia", fallbackZone: "Australia/Sydney" },
};

const storageKey = "studiovertix-region";
const usZone =
  /^(America\/(New_York|Detroit|Kentucky\/.+|Indiana\/.+|Chicago|Menominee|North_Dakota\/.+|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak)|Pacific\/Honolulu)$/;

function browserZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  } catch {
    return "";
  }
}

function regionOfZone(zone: string): Region | null {
  if (zone.startsWith("Australia/")) return "au";
  if (usZone.test(zone)) return "us";
  return null;
}

function isRegion(v: unknown): v is Region {
  return v === "us" || v === "au";
}

function readRegion(): Region {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (isRegion(saved)) return saved;
  } catch {
    // Storage blocked: fall back to the guess.
  }
  return regionOfZone(browserZone()) ?? "us";
}

const listeners = new Set<() => void>();
let memory: Region | null = null; // used only when localStorage is blocked

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === storageKey && cb(); // another tab changed it
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function setRegion(region: Region) {
  try {
    window.localStorage.setItem(storageKey, region);
  } catch {
    // Not saved; it still applies until the page is reloaded.
    memory = region;
  }
  listeners.forEach((l) => l());
}

/** The current region. Pages render for the US first, then switch on the client if needed. */
export function useRegion(): Region {
  return useSyncExternalStore(
    subscribe,
    () => memory ?? readRegion(),
    () => "us",
  );
}

/** The visitor's own time zone when it's in the region, otherwise the region's main one. */
export function regionTimeZone(region: Region): string {
  const zone = browserZone();
  return regionOfZone(zone) === region ? zone : regions[region].fallbackZone;
}

/** "America/Los_Angeles" → "Los Angeles". */
export function zoneCity(zone: string): string {
  return (zone.split("/").pop() ?? zone).replace(/_/g, " ");
}
