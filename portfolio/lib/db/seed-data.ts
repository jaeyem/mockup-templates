/**
 * PLACEHOLDER CONTENT.
 *
 * Every project and service here is a stand-in to replace from /admin.
 * The seed script inserts it into Neon, and public pages show it when DATABASE_URL is
 * not set, so the site can be previewed before the database exists.
 *
 * There are deliberately no testimonials: the section stays hidden until real ones are added.
 */
import type { NewProject, NewService } from "./schema";

const placeholderNote =
  "> **Placeholder case study.** This text is a stand-in. Replace it with the real story from the admin dashboard before launch.";

export const seedProjects: NewProject[] = [
  {
    slug: "aglugan",
    title: "AgLugan",
    summary:
      "A ride-hailing app for jeepneys, so commuters can see which jeepney is coming and where it is. (Placeholder summary)",
    category: "Web app",
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Maps"],
    coverImage: "/placeholders/aglugan-1.png",
    gallery: [
      { url: "/placeholders/aglugan-2.png", alt: "Placeholder: AgLugan route map screen" },
      { url: "/placeholders/aglugan-3.png", alt: "Placeholder: AgLugan driver screen" },
    ],
    liveUrl: null,
    isFeatured: true,
    sortOrder: 1,
    status: "published",
    content: `${placeholderNote}

## The problem

Commuters waited at the roadside with no idea when the next jeepney would pass or whether it had room. Drivers had no way to find passengers along the route.

## What we built

A web app with two sides: commuters see jeepneys moving along their route in real time, and drivers share their location and open seats with one tap.

## Key features

- Live map of jeepneys on each route
- Seat availability set by the driver
- Works on low-end Android phones and slow connections

## Results

Add a real result here, such as how many commuters or drivers use it.`,
  },
  {
    slug: "family-gift-exchange",
    title: "Family gift exchange",
    summary:
      "A web app that draws names for a family gift exchange and keeps everyone's wish list in one place. (Placeholder summary)",
    category: "Web app",
    techStack: ["Next.js", "TypeScript", "PostgreSQL"],
    coverImage: "/placeholders/family-gift-exchange-1.png",
    gallery: [
      { url: "/placeholders/family-gift-exchange-2.png", alt: "Placeholder: wish list screen" },
      { url: "/placeholders/family-gift-exchange-3.png", alt: "Placeholder: name draw screen" },
    ],
    liveUrl: null,
    isFeatured: true,
    sortOrder: 2,
    status: "published",
    content: `${placeholderNote}

## The problem

Drawing names on paper meant someone always drew themselves, and nobody knew what anyone else wanted.

## What we built

A shared space where the organizer invites the family, the app draws names fairly, and each person keeps a wish list only their giver can see.

## Key features

- Fair draw that never pairs someone with themselves or their partner
- Private wish lists
- Reminders before the exchange date

## Results

Add a real result here, such as how many families have used it.`,
  },
  {
    slug: "aeronautical-3d-portfolio",
    title: "3D portfolio for an aeronautical engineering student",
    summary:
      "An interactive 3D portfolio that lets visitors turn and inspect aircraft models from the student's coursework. (Placeholder summary)",
    category: "Website",
    techStack: ["Next.js", "Three.js", "TypeScript"],
    coverImage: "/placeholders/aeronautical-3d-portfolio-1.png",
    gallery: [
      { url: "/placeholders/aeronautical-3d-portfolio-2.png", alt: "Placeholder: 3D model viewer" },
      { url: "/placeholders/aeronautical-3d-portfolio-3.png", alt: "Placeholder: project detail page" },
    ],
    liveUrl: null,
    isFeatured: true,
    sortOrder: 3,
    status: "published",
    content: `${placeholderNote}

## The problem

A PDF résumé couldn't show the student's design work. Recruiters needed to see the models, not read about them.

## What we built

A portfolio where each project opens into a 3D model visitors can rotate and zoom, next to the write-up of the engineering behind it.

## Key features

- Interactive 3D models that load quickly on phones
- One page per project with drawings and notes
- Simple contact form for recruiters

## Results

Add a real result here, such as interviews or offers that came from it.`,
  },
  {
    slug: "vertixhub",
    title: "VertixHub",
    summary:
      "A brand website for a PC parts company, built to show the product range and send buyers to the right store. (Placeholder summary)",
    category: "E-commerce",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS"],
    coverImage: "/placeholders/vertixhub-1.png",
    gallery: [
      { url: "/placeholders/vertixhub-2.png", alt: "Placeholder: VertixHub product page" },
      { url: "/placeholders/vertixhub-3.png", alt: "Placeholder: VertixHub product list" },
    ],
    liveUrl: null,
    isFeatured: true,
    sortOrder: 4,
    status: "published",
    content: `${placeholderNote}

## The problem

The brand sold through marketplaces only, so it had no place of its own to show its full range or build trust.

## What we built

A brand site with a browsable catalog, detailed spec pages and clear links to buy from each store.

## Key features

- Product catalog with filters by part type
- Spec pages written for buyers, not engineers
- Fast on mobile, where most shoppers browse

## Results

Add a real result here, such as visits or sales the site brought in.`,
  },
];

export const seedServices: NewService[] = [
  {
    name: "Ready-made design",
    description:
      "Pick one of our designs for your trade. We fill it with your name, services, photos and reviews, and put it live.",
    features: [
      "Choose from the designs on the Templates page",
      "Your logo, colors, photos and wording",
      "Call and quote buttons that reach you",
      "Your own domain, connected for you",
    ],
    startingPrice: 500,
    timeline: "About 1 week",
    sortOrder: 0,
  },
  {
    name: "Business website",
    description: "A clear, fast website that tells customers what you do, where you are and how to reach you.",
    features: [
      "Up to 5 pages",
      "Works on phones, tablets and computers",
      "Contact form that sends to your email",
      "Shows up on Google with your hours and location",
    ],
    startingPrice: 900,
    timeline: "2 to 3 weeks",
    sortOrder: 1,
  },
  {
    name: "Online booking",
    description: "Customers pick a time and book themselves, so you spend less time on the phone.",
    features: [
      "Everything in a business website",
      "Booking calendar with your opening hours",
      "Email confirmations and reminders",
      "A simple page to see and manage bookings",
    ],
    startingPrice: 1800,
    timeline: "3 to 4 weeks",
    sortOrder: 2,
  },
  {
    name: "Online shop",
    description: "Sell your products online and take payment by card, with orders sent straight to you.",
    features: [
      "Everything in a business website",
      "Product pages you can edit yourself",
      "Card payments and order emails",
      "Delivery or pickup options",
    ],
    startingPrice: 2500,
    timeline: "4 to 6 weeks",
    sortOrder: 3,
  },
  {
    name: "Custom web app",
    description:
      "A tool built around how your business works, like a customer portal, an order system or a staff dashboard.",
    features: [
      "We plan it together before any building starts",
      "Logins for you, your staff or your customers",
      "Built to grow with your business",
    ],
    startingPrice: null,
    timeline: "Depends on scope",
    sortOrder: 4,
  },
];
