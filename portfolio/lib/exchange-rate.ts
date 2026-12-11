import "server-only";
import { cacheLife, cacheTag } from "next/cache";

/**
 * How many Australian dollars one US dollar buys today, from Frankfurter (European Central Bank
 * reference rates, updated each working day; no key needed). Cached for a day. Returns null if the
 * service can't be reached, and the site then shows US prices only. No visitor data is sent.
 */
export async function getUsdToAud(): Promise<number | null> {
  "use cache";
  cacheLife("days");
  cacheTag("exchange-rate");
  try {
    const res = await fetch("https://api.frankfurter.dev/v1/latest?base=USD&symbols=AUD", {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { rates?: { AUD?: unknown } };
    const rate = data.rates?.AUD;
    return typeof rate === "number" && rate > 0.5 && rate < 5 ? rate : null; // reject anything absurd
  } catch {
    return null;
  }
}
