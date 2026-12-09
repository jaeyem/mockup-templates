import { cacheLife } from "next/cache";

/** The current year, cached so the footer stays static. */
export async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
