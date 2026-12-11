"use client";

/**
 * The templates this visitor opened most recently, newest first, kept on this device only
 * (localStorage). Read it with useSyncExternalStore(subscribeRecent, recentSnapshot, serverRecentSnapshot).
 */

const KEY = "sv-recent-templates";
const MAX = 6;
const EMPTY: readonly number[] = [];
const listeners = new Set<() => void>();
let cache: { raw: string | null; ids: readonly number[] } = { raw: null, ids: EMPTY };

function read(): readonly number[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cache.raw) return cache.ids;
  let ids: readonly number[] = EMPTY;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) ids = parsed.filter((n): n is number => Number.isInteger(n)).slice(0, MAX);
  } catch {}
  cache = { raw, ids };
  return ids;
}

export function recordRecent(id: number) {
  const next = [id, ...read().filter((n) => n !== id)].slice(0, MAX);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return;
  }
  listeners.forEach((l) => l());
}

export function clearRecent() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((l) => l());
}

export function subscribeRecent(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const recentSnapshot = read;
export const serverRecentSnapshot = () => EMPTY;
