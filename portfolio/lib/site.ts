/**
 * The studio inbox: new inquiries are emailed here, and it's the public address until one is set in admin → Settings.
 * The privacy and terms pages use it too (lib/legal.ts), unless PRIVACY_EMAIL is set.
 */
const studioEmail = "janmichael@studiovertix.com";

/** Site-wide constants. Things the owner changes often (availability, email, socials) live in admin → Settings. */
export const site = {
  name: "StudioVertix",
  role: "Websites and web apps for growing businesses",
  description:
    "StudioVertix builds websites and web apps for small businesses in the US and Australia. Fast, made for phones and built to bring customers. Simple prices from US$300.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  /** The address without https://, like "www.example.com". Shown in the carousel's browser bar. */
  get host(): string {
    return new URL(this.url).host;
  },
  /** Public email used until one is saved in admin → Settings, and in demo mode. */
  fallbackEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || studioEmail,
  /** Where new inquiries from the contact form are sent. */
  inquiryEmail: process.env.INQUIRY_EMAIL || studioEmail,
  /** Payment terms shown under the pricing. */
  paymentTerms:
    "Half to start, half before launch. Prices are set in US dollars (Australian amounts are converted at the day’s rate) and fixed in writing before any work begins.",
} as const;

/** What we build with, shown under the statement on the home page. */
export const techStack = [
  {
    group: "Front end",
    items: [
      "HTML",
      "CSS",
      "JavaScript",
      "TypeScript",
      "React",
      "Next.js",
      "Vue",
      "Nuxt",
      "Angular",
      "Svelte",
      "Astro",
      "Tailwind CSS",
      "Sass",
      "Bootstrap",
      "Vite",
      "Redux",
      "Motion",
      "GSAP",
      "Three.js",
    ],
  },
  {
    group: "Back end",
    items: [
      "Node.js",
      "Express",
      "NestJS",
      "Python",
      "Django",
      "FastAPI",
      "Flask",
      "PHP",
      "Laravel",
      "Go",
      "Java",
      "Spring Boot",
      "C# and .NET",
      "REST APIs",
      "GraphQL",
      "WebSockets",
    ],
  },
  {
    group: "Databases",
    items: ["PostgreSQL", "MySQL", "MongoDB", "SQLite", "Redis", "Supabase", "Firebase", "Prisma", "Drizzle"],
  },
  {
    group: "Hosting, CMS and tools",
    items: [
      "Vercel",
      "Netlify",
      "AWS",
      "Google Cloud",
      "Cloudflare",
      "Docker",
      "Git and GitHub",
      "WordPress",
      "Shopify",
      "WooCommerce",
      "Sanity",
      "Strapi",
      "Stripe",
      "Figma",
    ],
  },
] as const;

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
const aud = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 });

/** Whole US dollars, like "$650". */
export function formatPrice(amount: number): string {
  return usd.format(amount);
}

/** Whole Australian dollars, always marked as A$, like "A$460". */
export function formatAud(amount: number): string {
  // en-AU writes "$460"; spell out which dollar, since US prices sit right beside it.
  return `A${aud.format(amount).replace(/^A?$/, "$")}`;
}
