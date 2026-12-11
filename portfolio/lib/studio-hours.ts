/**
 * When the studio answers messages: weekdays between two hours in its own time zone. Set
 * NEXT_PUBLIC_STUDIO_TIMEZONE (an IANA zone like "America/Denver") to show the "online" sign on the contact
 * page; NEXT_PUBLIC_STUDIO_HOURS ("9-17", 24-hour) overrides the default hours. Unset: no sign at all,
 * rather than a guess.
 */
const zone = process.env.NEXT_PUBLIC_STUDIO_TIMEZONE || null;
const [openHour, closeHour] = (process.env.NEXT_PUBLIC_STUDIO_HOURS || "9-17")
  .split("-")
  .map((n) => Number.parseInt(n, 10));

export const studioHours =
  zone && Number.isInteger(openHour) && Number.isInteger(closeHour) && openHour < closeHour
    ? { zone, open: openHour, close: closeHour }
    : null;

/** A booking page (Cal.com, Calendly or similar). Unset: the contact page shows no booking link. */
export const bookingUrl = process.env.NEXT_PUBLIC_BOOKING_URL || null;

/** Weekday (0 Sunday … 6 Saturday) and hour in `zone` at `date`. */
function zoned(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(date);
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(
    parts.find((p) => p.type === "weekday")!.value,
  );
  const hour = Number(parts.find((p) => p.type === "hour")!.value);
  return { weekday, hour };
}

function isOpenAt(date: Date, hours: NonNullable<typeof studioHours>) {
  const { weekday, hour } = zoned(date, hours.zone);
  return weekday >= 1 && weekday <= 5 && hour >= hours.open && hour < hours.close;
}

/** Whether the studio is in now, and if not, when it next opens (to the hour). */
export function studioStatus(now: Date, hours: NonNullable<typeof studioHours>) {
  if (isOpenAt(now, hours)) return { open: true as const };
  const next = new Date(now);
  next.setMinutes(0, 0, 0);
  for (let i = 0; i < 24 * 8; i++) {
    next.setHours(next.getHours() + 1);
    if (isOpenAt(next, hours)) return { open: false as const, opensAt: new Date(next) };
  }
  return { open: false as const, opensAt: null };
}
