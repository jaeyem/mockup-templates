/** Site-wide settings. Edit these, not the components. */
export const site = {
  name: "StudioVertix",
  description:
    "StudioVertix builds websites for local businesses that don't have one yet. Start from a ready-made design or get one built around how you work, so customers can find you, call you and book online.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  /** Shown on the contact page and in the footer. Leave empty to hide it. */
  publicEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  /** Currency for "starting at" prices. Prices are stored as whole units. */
  currency: { code: "USD", locale: "en-US" },
  /** Links shown in the footer. Leave a value empty to hide it. */
  social: {
    facebook: "",
    instagram: "",
    linkedin: "",
  },
} as const;

export const projectCategories = ["Website", "Web app", "E-commerce", "Booking system"] as const;
export type ProjectCategory = (typeof projectCategories)[number];

export const businessTypes = [
  "Café or restaurant",
  "Shop or retail",
  "Clinic or health",
  "Trades and home services",
  "Salon or wellness",
  "Professional services",
  "Other",
] as const;

export const needsOptions = [
  "A website for my business",
  "One of your ready-made designs",
  "Online booking or appointments",
  "An online shop",
  "A custom web app",
  "Fix or redesign my current site",
] as const;

export const budgetRanges = [
  "Under $1,000",
  "$1,000 to $2,500",
  "$2,500 to $5,000",
  "$5,000 or more",
  "Not sure yet",
] as const;

export const timelines = ["As soon as possible", "Within a month", "In 1 to 3 months", "Just exploring"] as const;

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat(site.currency.locale, {
    style: "currency",
    currency: site.currency.code,
    maximumFractionDigits: 0,
  }).format(amount);
}
