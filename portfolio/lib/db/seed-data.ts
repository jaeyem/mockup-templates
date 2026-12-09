/**
 * PLACEHOLDER CONTENT.
 *
 * Projects, services, prices and FAQ answers here are stand-ins to replace from /admin.
 * The templates are real: they're the HTML designs in the repository's templates/ folder.
 * Seeding inserts all of this into the database, and public pages show it when DATABASE_URL
 * isn't set, so the site can be previewed before a database exists.
 *
 * There are deliberately no testimonials and no client counts: the trust row and the
 * testimonials stay hidden until real ones are added.
 */
import type { NewFaq, NewPricingPackage, NewProject, NewService, NewTemplate, SiteSettings } from "./schema";

const placeholderNote =
  "> **Placeholder case study.** This text is a stand-in. Replace it with the real story from the admin dashboard before launch.";

function caseStudy(parts: { problem: string; solution: string; features: string[]; results: string }) {
  return `${placeholderNote}

## The problem

${parts.problem}

## The solution

${parts.solution}

## Key features

${parts.features.map((f) => `- ${f}`).join("\n")}

## Results

${parts.results}`;
}

export const seedProjects: NewProject[] = [
  {
    slug: "aglugan",
    title: "AgLugan",
    summary:
      "A ride-hailing app for jeepneys, so commuters can see which jeepney is coming and where it is. (Placeholder summary)",
    category: "Web app",
    resultStat: "2 apps in one: riders and drivers",
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Maps"],
    platform: "Next.js",
    coverImage: "/placeholders/aglugan-1.png",
    gallery: [
      { url: "/placeholders/aglugan-2.png", alt: "Placeholder: AgLugan route map screen" },
      { url: "/placeholders/aglugan-3.png", alt: "Placeholder: AgLugan driver screen" },
    ],
    liveUrl: null,
    isFeatured: true,
    sortOrder: 1,
    status: "published",
    content: caseStudy({
      problem:
        "Commuters waited at the roadside with no idea when the next jeepney would pass or whether it had room. Drivers had no way to find passengers along the route.",
      solution:
        "A web app with two sides: commuters see jeepneys moving along their route in real time, and drivers share their location and open seats with one tap.",
      features: [
        "Live map of jeepneys on each route",
        "Seat availability set by the driver",
        "Works on low-end Android phones and slow connections",
      ],
      results: "Add a real result here, such as how many commuters or drivers use it.",
    }),
  },
  {
    slug: "family-gift-exchange",
    title: "Family gift exchange",
    summary:
      "A web app that draws names for a family gift exchange and keeps everyone's wish list in one place. (Placeholder summary)",
    category: "Web app",
    resultStat: "1 tap to draw every name",
    techStack: ["Next.js", "TypeScript", "PostgreSQL"],
    platform: "Next.js",
    coverImage: "/placeholders/family-gift-exchange-1.png",
    gallery: [
      { url: "/placeholders/family-gift-exchange-2.png", alt: "Placeholder: wish list screen" },
      { url: "/placeholders/family-gift-exchange-3.png", alt: "Placeholder: name draw screen" },
    ],
    liveUrl: null,
    isFeatured: true,
    sortOrder: 2,
    status: "published",
    content: caseStudy({
      problem: "Drawing names on paper meant someone always drew themselves, and nobody knew what anyone else wanted.",
      solution:
        "A shared space where the organizer invites the family, the app draws names fairly, and each person keeps a wish list only their giver can see.",
      features: [
        "Fair draw that never pairs someone with themselves or their partner",
        "Private wish lists",
        "Reminders before the exchange date",
      ],
      results: "Add a real result here, such as how many families have used it.",
    }),
  },
  {
    slug: "aeronautical-3d-portfolio",
    title: "3D portfolio for an aeronautical engineering student",
    summary:
      "An interactive 3D portfolio that lets visitors turn and inspect aircraft models from the student's coursework. (Placeholder summary)",
    category: "Website",
    resultStat: "3D models that turn in the browser",
    techStack: ["Next.js", "Three.js", "TypeScript"],
    platform: "Next.js",
    coverImage: "/placeholders/aeronautical-3d-portfolio-1.png",
    gallery: [
      { url: "/placeholders/aeronautical-3d-portfolio-2.png", alt: "Placeholder: 3D model viewer" },
      { url: "/placeholders/aeronautical-3d-portfolio-3.png", alt: "Placeholder: project detail page" },
    ],
    liveUrl: null,
    isFeatured: true,
    sortOrder: 3,
    status: "published",
    content: caseStudy({
      problem:
        "A PDF résumé couldn't show the student's design work. Recruiters needed to see the models, not read about them.",
      solution:
        "A portfolio where each project opens into a 3D model visitors can rotate and zoom, next to the write-up of the engineering behind it.",
      features: [
        "Interactive 3D models that load quickly on phones",
        "One page per project with drawings and notes",
        "Simple contact form for recruiters",
      ],
      results: "Add a real result here, such as interviews or offers that came from it.",
    }),
  },
  {
    slug: "vertixhub",
    title: "VertixHub",
    summary:
      "A brand website for a PC parts company, built to show the product range and send buyers to the right store. (Placeholder summary)",
    category: "E-commerce",
    resultStat: "Every product line on one site",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS"],
    platform: "Next.js",
    coverImage: "/placeholders/vertixhub-1.png",
    gallery: [
      { url: "/placeholders/vertixhub-2.png", alt: "Placeholder: VertixHub product page" },
      { url: "/placeholders/vertixhub-3.png", alt: "Placeholder: VertixHub product list" },
    ],
    liveUrl: null,
    isFeatured: true,
    sortOrder: 4,
    status: "published",
    content: caseStudy({
      problem:
        "The brand sold through marketplaces only, so it had no place of its own to show its full range or build trust.",
      solution: "A brand site with a browsable catalog, detailed spec pages and clear links to buy from each store.",
      features: [
        "Product catalog with filters by part type",
        "Spec pages written for buyers, not engineers",
        "Fast on mobile, where most shoppers browse",
      ],
      results: "Add a real result here, such as visits or sales the site brought in.",
    }),
  },
];

/** Real templates from the templates/ folder. First of each trade first, so the home carousel shows one of each. */
const templateRows: Omit<NewTemplate, "previewImage" | "livePreviewUrl" | "startingPrice">[] = [
  {
    slug: "plumbing",
    name: "Problem picker",
    businessType: "Plumbing",
    description: "Opens by asking what the visitor needs help with, so they pick their problem before anything else.",
    features: ["Pick-your-problem start", "Emergency call button", "Service area", "Reviews"],
  },
  {
    slug: "roofing",
    name: "Street view",
    businessType: "Roofing",
    description: "A dark, photo-led first screen with a strip of services, recent roofs and an estimate form.",
    features: ["Photo-led hero", "Recent work", "Estimate form", "Services strip"],
  },
  {
    slug: "electrician",
    name: "Switchboard",
    businessType: "Electrical",
    description: "Visitors switch on the services they need, then describe the job in a short form.",
    features: ["Service switches", "Job request form", "Licensed and insured", "Reviews"],
  },
  {
    slug: "hvac",
    name: "Comfort call",
    businessType: "Heating and cooling",
    description: "Heating and cooling services with call buttons that stay in reach, reviews, hours and a quote form.",
    features: ["Call buttons", "Quote form", "Opening hours", "Reviews"],
  },
  {
    slug: "cleaning-services",
    name: "Fresh start",
    businessType: "Cleaning",
    description: "Bright and open. Services, reviews, area and hours, ending with a quote request.",
    features: ["Service list", "Quote request", "Service area", "Reviews"],
  },
  {
    slug: "landscaping",
    name: "Arched garden",
    businessType: "Landscaping",
    description: "An arched photo, a gallery of finished yards and three simple steps to a quote.",
    features: ["Photo gallery", "3-step quote", "Before and after", "Reviews"],
  },
  {
    slug: "auto-repair",
    name: "Dashboard lights",
    businessType: "Auto repair",
    description: "Drivers tap the warning light on their dashboard to see what it means, then book the car in.",
    features: ["Warning-light guide", "Online booking", "Services and prices", "Reviews"],
  },
  {
    slug: "plumbing-2",
    name: "Always on call",
    businessType: "Plumbing",
    description: "The phone number, hours and service area sit in a bar that stays in view as visitors scroll.",
    features: ["Sticky call bar", "Service area", "Emergency callouts", "Reviews"],
  },
  {
    slug: "roofing-2",
    name: "Roof app",
    businessType: "Roofing",
    description: "Laid out like an app, with a side menu and large call and estimate buttons that stay on screen.",
    features: ["App-style layout", "Estimate button", "Project gallery", "Financing"],
  },
  {
    slug: "electrician-2",
    name: "Bright line",
    businessType: "Electrical",
    description: "Clean white and electric blue, with a step-by-step process and a project request form.",
    features: ["Step-by-step process", "Project request form", "Services", "Reviews"],
  },
  {
    slug: "hvac-2",
    name: "Quote first",
    businessType: "Heating and cooling",
    description: "A quote form right in the first screen, and the equipment brands the business services.",
    features: ["Quote form up top", "Brands serviced", "Maintenance plans", "Reviews"],
  },
  {
    slug: "cleaning-services-2",
    name: "Quiet clean",
    businessType: "Cleaning",
    description: "Calm and centered, with a serif headline and a short form about the space to be cleaned.",
    features: ["Calm layout", "Space-size form", "Services", "Reviews"],
  },
  {
    slug: "landscaping-2",
    name: "Four seasons",
    businessType: "Landscaping",
    description: "A season-by-season care section, recent yards and a quote button that stands out.",
    features: ["Seasonal care plans", "Recent yards", "Quote button", "Reviews"],
  },
  {
    slug: "auto-repair-2",
    name: "Quick check-in",
    businessType: "Auto repair",
    description: "A check-in form in the first screen: the car, the problem, then a time that suits.",
    features: ["Check-in form up top", "Pick a time", "Services", "Reviews"],
  },
];

export const seedTemplates: NewTemplate[] = templateRows.map((t, i) => ({
  ...t,
  startingPrice: 300,
  previewImage: `/template-shots/${t.slug}.jpg`,
  livePreviewUrl: `/previews/${t.slug}.html`,
  sortOrder: i + 1,
  isPublished: true,
}));

export const seedServices: NewService[] = [
  {
    name: "Business websites",
    description: "A clear, fast site that tells customers what you do, where you are and how to reach you.",
    image: "/template-thumbs/hvac.jpg",
    sortOrder: 1,
  },
  {
    name: "Ready-made templates",
    description: "Pick a design that's already built. We add your name, photos and services, and put it live.",
    image: "/template-thumbs/landscaping.jpg",
    sortOrder: 2,
  },
  {
    name: "Online booking",
    description: "Customers choose a time and book themselves, so you spend less time on the phone.",
    image: "/template-thumbs/auto-repair-2.jpg",
    sortOrder: 3,
  },
  {
    name: "Online shops",
    description: "Sell your products online and take card payments, with orders sent straight to you.",
    image: "/placeholders/vertixhub-1.png",
    sortOrder: 4,
  },
  {
    name: "Custom web apps",
    description: "Tools built around how you work: a customer portal, an order system or a staff dashboard.",
    image: "/placeholders/aglugan-1.png",
    sortOrder: 5,
  },
];

export const seedPricing: NewPricingPackage[] = [
  {
    name: "Starter",
    summary: "A new business getting online for the first time.",
    priceUsd: 300,
    pricePhp: null,
    isFromPrice: false,
    billing: "one_time",
    features: [
      "Up to 5 pages",
      "Looks right on phones",
      "Contact form to your email",
      "Basic Google setup",
      "2 rounds of changes",
      "Ready in about 2 weeks",
    ],
    isHighlighted: true,
    ctaLabel: "Start with Starter",
    sortOrder: 1,
  },
  {
    name: "Business",
    summary: "For businesses that want to update the site themselves and take bookings.",
    priceUsd: 650,
    pricePhp: null,
    isFromPrice: false,
    billing: "one_time",
    features: [
      "Up to 10 pages",
      "A dashboard to edit your own content",
      "Booking or inquiry system",
      "Map and social links",
      "3 rounds of changes",
    ],
    isHighlighted: false,
    ctaLabel: "Choose Business",
    sortOrder: 2,
  },
  {
    name: "Custom web app",
    summary: "For tools built around how your business works.",
    priceUsd: 1200,
    pricePhp: null,
    isFromPrice: true,
    billing: "one_time",
    features: [
      "Logins for staff or customers",
      "Your own database",
      "Dashboards and reports",
      "Online shop and payments",
    ],
    isHighlighted: false,
    ctaLabel: "Get a quote",
    sortOrder: 3,
  },
  {
    name: "Care plan",
    summary: "Optional, for any package. Cancel any month.",
    priceUsd: 25,
    pricePhp: null,
    isFromPrice: false,
    billing: "monthly",
    features: [
      "Hosting set up and looked after",
      "Updates and backups",
      "Small edits each month",
      "We watch it stays online",
    ],
    isHighlighted: false,
    ctaLabel: "Add the care plan",
    sortOrder: 4,
  },
];

export const seedFaqs: NewFaq[] = [
  {
    question: "How do we get started?",
    answer:
      "Send us a short message about your business. We reply within one working day, book a 20-minute call, then send a fixed price and a timeline in writing. Nothing starts until you say yes.",
  },
  {
    question: "How long does a website take?",
    answer:
      "A Starter site takes about two weeks from the day we have your details. Business sites take two to four weeks, and custom web apps are planned together before we give a date.",
  },
  {
    question: "How many changes can I ask for?",
    answer:
      "Starter includes two rounds of changes and Business includes three. A round is one list of everything you'd like changed. Small fixes after launch are covered by the care plan.",
  },
  {
    question: "How does payment work?",
    answer:
      "Half to start and half at launch. You get the full price in writing before any work begins, and it doesn't change unless you ask for something new.",
  },
  {
    question: "Where will my website be hosted?",
    answer:
      "We set it up on fast, reliable hosting in your name, so you always own it. Most small business sites cost little or nothing to host. We'll tell you exactly what to expect.",
  },
  {
    question: "What happens after launch?",
    answer:
      "We show you how to make simple updates yourself. If you'd rather not, the care plan covers updates, backups and small edits each month.",
  },
  {
    question: "Do you work with businesses outside your city?",
    answer:
      "Yes. We work remotely, with calls and messages at times that suit you. Everything, from planning to handover, happens online.",
  },
  {
    question: "What do I need to send you?",
    answer:
      "Your logo if you have one, a few photos, your services and prices, and your hours. If you're missing something, we'll help you put it together.",
  },
].map((f, i) => ({ ...f, sortOrder: i + 1 }));

export const defaultSettings: SiteSettings = {
  id: 1,
  availabilityOn: true,
  availabilityText: "Available for projects",
  contactEmail: "",
  socials: {},
};
