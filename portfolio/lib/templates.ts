/**
 * The ready-made designs in the repository's `templates/` folder.
 *
 * `scripts/sync-templates.mjs` copies those HTML files into `public/previews/` before every dev run and build,
 * and checks that every slug listed here has a file. Thumbnails live in `public/template-thumbs/` (1280×800 JPG).
 * To add a design: put the HTML file in `templates/`, add a screenshot, and add an entry here.
 */

export const trades = ["Plumbing", "Roofing", "Electrical", "HVAC", "Cleaning", "Landscaping", "Auto repair"] as const;
export type Trade = (typeof trades)[number];

export type SiteTemplate = {
  slug: string;
  trade: Trade;
  /** Which of the trade's designs this is: 1 or 2. */
  design: number;
  description: string;
};

export const siteTemplates: SiteTemplate[] = [
  {
    slug: "plumbing",
    trade: "Plumbing",
    design: 1,
    description:
      "White, navy and red. It opens by asking what the visitor needs help with, so they pick their problem first.",
  },
  {
    slug: "plumbing-2",
    trade: "Plumbing",
    design: 2,
    description: "Navy and yellow, with the phone number, hours and service area in a bar that's always in view.",
  },
  {
    slug: "roofing",
    trade: "Roofing",
    design: 1,
    description:
      "A dark, photo-led first screen with a strip of services underneath, recent work and an estimate form.",
  },
  {
    slug: "roofing-2",
    trade: "Roofing",
    design: 2,
    description: "Laid out like an app, with a side menu and large call and estimate buttons that stay on screen.",
  },
  {
    slug: "electrician",
    trade: "Electrical",
    design: 1,
    description:
      "A blueprint grid in indigo and yellow. Visitors switch on the services they need, then describe the job.",
  },
  {
    slug: "electrician-2",
    trade: "Electrical",
    design: 2,
    description: "Clean white and electric blue, with a step-by-step process and a project request form.",
  },
  {
    slug: "hvac",
    trade: "HVAC",
    design: 1,
    description: "Navy with orange call buttons. Heating and cooling services, reviews, hours and a free quote form.",
  },
  {
    slug: "hvac-2",
    trade: "HVAC",
    design: 2,
    description: "Puts a quote form right in the first screen, and lists the equipment brands the business services.",
  },
  {
    slug: "cleaning-services",
    trade: "Cleaning",
    design: 1,
    description: "Bright and open with a teal call button. Services, reviews, area and hours, and a quote request.",
  },
  {
    slug: "cleaning-services-2",
    trade: "Cleaning",
    design: 2,
    description: "Calm and centered with a serif headline. It ends with a short form about the space to be cleaned.",
  },
  {
    slug: "landscaping",
    trade: "Landscaping",
    design: 1,
    description: "Lime green with an arched photo, a gallery of finished yards and three simple steps to a quote.",
  },
  {
    slug: "landscaping-2",
    trade: "Landscaping",
    design: 2,
    description: "Deep green with a terracotta quote button, a season-by-season care section and recent yards.",
  },
  {
    slug: "auto-repair",
    trade: "Auto repair",
    design: 1,
    description:
      "Dark workshop colors. Drivers tap the warning light on their dashboard to see what it means, then book in.",
  },
  {
    slug: "auto-repair-2",
    trade: "Auto repair",
    design: 2,
    description: "Green and amber, with a quick check-in form in the first screen: the car, the problem, then a time.",
  },
];

export function templateName(t: Pick<SiteTemplate, "trade" | "design">) {
  return `${t.trade}, design ${t.design}`;
}

export function previewUrl(slug: string) {
  return `/previews/${slug}.html`;
}

export function thumbUrl(slug: string) {
  return `/template-thumbs/${slug}.jpg`;
}

export function getTemplate(slug: string) {
  return siteTemplates.find((t) => t.slug === slug);
}
