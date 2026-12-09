/** Site-wide constants. Things the owner changes often (availability, email, socials) live in admin → Settings. */
export const site = {
  name: "StudioVertix",
  role: "Websites and web apps for growing businesses",
  description:
    "StudioVertix builds websites and web apps for businesses that don't have one yet. Fast, made for phones and built to bring customers. Simple prices from $300.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  /** Used until an email is saved in admin → Settings, and in demo mode. */
  fallbackEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  /** Payment terms shown under the pricing. */
  paymentTerms: "Half to start, half at launch. The price is fixed in writing before any work begins.",
} as const;

export const projectCategories = ["Website", "Web app", "E-commerce", "Booking system"] as const;
export type ProjectCategory = (typeof projectCategories)[number];

export const businessTypes = [
  "Café or restaurant",
  "Salon or beauty",
  "Clinic or health",
  "Shop or retail",
  "Trades and home services",
  "Professional services",
  "Something else",
] as const;

export const budgetRanges = [
  "Under $500",
  "$500 to $1,000",
  "$1,000 to $2,500",
  "$2,500 or more",
  "Not sure yet",
] as const;

export const timelines = ["As soon as possible", "Within a month", "In 1 to 3 months", "Just exploring"] as const;

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const php = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 });

/** Whole US dollars, like "$650". */
export function formatPrice(amount: number): string {
  return usd.format(amount);
}

/** Whole pesos, like "₱37,000". */
export function formatPeso(amount: number): string {
  return php.format(amount);
}
