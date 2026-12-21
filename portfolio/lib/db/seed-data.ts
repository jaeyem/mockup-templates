/**
 * PLACEHOLDER CONTENT.
 *
 * Services, prices and FAQ answers here are stand-ins to replace from /admin.
 * The templates are real: they're the HTML designs in the repository's templates/ folder.
 * Seeding inserts all of this into the database, and public pages show it when DATABASE_URL
 * isn't set, so the site can be previewed before a database exists.
 *
 * There are deliberately no testimonials and no client counts: the trust row and the
 * testimonials stay hidden until real ones are added.
 */
import type {
  NewFaq,
  NewPricingPackage,
  NewProject,
  NewService,
  NewTeamMember,
  NewTemplate,
  SiteSettings,
} from "./schema";
import { hostedTemplateUrl } from "../template-host";

/**
 * No projects are seeded: the work page only shows real client projects. Add each case study
 * from /admin → Projects when the project goes live.
 */
export const seedProjects: NewProject[] = [];

/**
 * Placeholder case studies that earlier versions seeded. db:migrate deletes them from existing
 * databases (only while they still carry the placeholder note or placeholder images).
 */
export const retiredPlaceholderProjects = {
  slugs: ["aglugan", "family-gift-exchange", "aeronautical-3d-portfolio", "vertixhub"],
  contentMarker: "> **Placeholder case study.**",
  imagePrefix: "/placeholders/",
  /** Service images that pointed at those projects' screenshots, and what replaces them. */
  serviceImages: {
    "/placeholders/vertixhub-1.png": "/template-thumbs/cleaning-services.jpg",
    "/placeholders/aglugan-1.png": "/template-thumbs/electrician-2.jpg",
  } as Record<string, string>,
};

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

/**
 * Glow and shadow colour behind each preview in the carousel: the template's own brand colour,
 * brightened where needed so it reads on the near-black page. Migration 0003 sets the same values.
 */
export const templateAccents: Record<string, string> = {
  plumbing: "#2aa3d8",
  "plumbing-2": "#facc15",
  roofing: "#e07a1f",
  "roofing-2": "#2e9e5b",
  electrician: "#6d63f0",
  "electrician-2": "#3b6ef5",
  hvac: "#5b8def",
  "hvac-2": "#e05a2b",
  landscaping: "#a3e635",
  "landscaping-2": "#5fa37a",
  "cleaning-services": "#14b8a6",
  "cleaning-services-2": "#60a5fa",
  "auto-repair": "#e03131",
  "auto-repair-2": "#f59e0b",
};

export const seedTemplates: NewTemplate[] = templateRows.map((t, i) => ({
  ...t,
  startingPrice: 300,
  previewImage: `/template-shots/${t.slug}.jpg`,
  mobilePreviewImage: `/template-shots-mobile/${t.slug}.jpg`,
  accentColor: templateAccents[t.slug] ?? "#ff6b2c",
  // Empty: "Live preview" opens this template's own demo page at /preview/<slug>.
  livePreviewUrl: "",
  sortOrder: i + 1,
  isPublished: true,
}));

/**
 * Templates served live by the template host (lib/template-host.ts), not from templates/. Their previews are
 * framed from the host; screenshots are in public/template-shots and public/template-shots-mobile as usual.
 * Migration 0008 adds these to databases that already exist. Keep the two in step.
 */
export const hostedTemplateRows: Omit<NewTemplate, "previewImage" | "livePreviewUrl" | "startingPrice">[] = [
  {
    slug: "accounting-firm",
    name: "Ledger",
    businessType: "Accounting",
    description:
      "Calm and credible, for accountants and other professional firms. Services by client type, a fee estimator, the team and an appointment request.",
    features: ["Fee estimator", "Services by client type", "Team profiles", "Appointment request"],
    accentColor: "#b4373f",
  },
  {
    slug: "contractor-portfolio",
    name: "Blueprint",
    businessType: "Construction",
    description:
      "Led by finished projects, for builders and remodelers. A filterable gallery where each home has its story, timeline and budget, then an estimate request.",
    features: ["Filterable project gallery", "Project stories", "Estimate request", "Reviews"],
    accentColor: "#c08a4d",
  },
  {
    slug: "plumber-modern",
    name: "Workhorse",
    businessType: "Plumbing",
    description:
      "Bold and practical, with call buttons always in reach. Flat-rate prices, a ZIP code check for the service area and a three-step quote request.",
    features: ["ZIP code check", "Flat-rate prices", "3-step quote form", "Sticky call bar"],
    accentColor: "#ffc72c",
  },
  {
    slug: "restaurant-classic",
    name: "Trattoria",
    businessType: "Restaurant",
    description:
      "Warm and appetite-led. A tabbed menu with dietary marks, the kitchen's story and table booking that shows the open times for the chosen night.",
    features: ["Tabbed menu", "Table booking", "Dietary marks", "Opening hours"],
    accentColor: "#e8a33d",
  },
  {
    slug: "salon-editorial",
    name: "Atelier",
    businessType: "Hair salon",
    description:
      "An editorial one-page site for salons and spas. Prices by service, stylist profiles, a photo gallery and booking in four steps.",
    features: ["4-step booking", "Stylist profiles", "Photo gallery", "Service prices"],
    accentColor: "#f2d7d0",
  },
];

export const seedHostedTemplates: NewTemplate[] = hostedTemplateRows.map((t, i) => ({
  ...t,
  startingPrice: 300,
  previewImage: `/template-shots/${t.slug}.jpg`,
  mobilePreviewImage: `/template-shots-mobile/${t.slug}.jpg`,
  livePreviewUrl: hostedTemplateUrl(t.slug),
  sortOrder: seedTemplates.length + i + 1,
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
    image: "/template-thumbs/cleaning-services.jpg",
    sortOrder: 4,
  },
  {
    name: "Custom web apps",
    description: "Tools built around how you work: a customer portal, an order system or a staff dashboard.",
    image: "/template-thumbs/electrician-2.jpg",
    sortOrder: 5,
  },
];

export const seedPricing: NewPricingPackage[] = [
  {
    name: "Starter",
    summary: "A new business getting online for the first time.",
    priceUsd: 300,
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
    summary: "Optional, for any package. Cancel any time with 30 days' notice.",
    priceUsd: 25,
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

/** The founders. Photos are 4:5 portraits in public/team/, replaceable from admin → Team. */
export const seedTeam: NewTeamMember[] = [
  {
    name: "Kennely Ray Bucang",
    role: "Developer",
    photo: "/team/kennely-ray-bucang.jpg",
    shortBio: "",
    sortOrder: 1,
  },
  {
    name: "Jan Michael Villanueva",
    role: "Developer",
    photo: "/team/jan-michael-villanueva.jpg",
    shortBio: "",
    sortOrder: 2,
  },
];

/** Every template seeded into a new database and shown in demo mode: the templates/ designs, then the hosted ones. */
export const allSeedTemplates: NewTemplate[] = [...seedTemplates, ...seedHostedTemplates];
