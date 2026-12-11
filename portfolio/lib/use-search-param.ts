"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

const read = () => window.location.search;
const readOnServer = () => "";

/**
 * One query parameter, read in the browser. Unlike useSearchParams, it doesn't keep the page out of the
 * prerendered shell: the shell renders as if the parameter were absent, and the real value arrives as the
 * page hydrates (React re-checks the address once the component mounts, so it's right after client-side
 * navigation too). Use it where a missing value has a sensible default for that first paint.
 */
export function useSearchParam(name: string): string | null {
  const search = useSyncExternalStore(subscribe, read, readOnServer);
  return new URLSearchParams(search).get(name);
}
