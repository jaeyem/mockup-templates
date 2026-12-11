/** Formatting shared by server and client components. */

/** A calendar date stored without a time (like a due date), shown the same everywhere: "Dec 18, 2026". */
export function formatDay(iso: string | null | undefined, options: Intl.DateTimeFormatOptions = {}): string {
  if (!iso) return "Not set";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
    ...options,
  }).format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}

/** US cents to "$1,250" (or "$1,250.50" when there are cents). */
export function formatUsd(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

/** "Casey" from "Casey Morgan". */
export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "")).toUpperCase() || "?";
}

/** Today's date as YYYY-MM-DD in UTC. */
export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
