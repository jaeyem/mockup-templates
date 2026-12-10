// Sample content for the template previews on this site. The source files in templates/ keep their
// [BUSINESS NAME]-style fields for client work; sync-templates.mjs fills these in only in the copies
// served from public/previews, so the showcase shows a finished-looking site.
//
// Every business here is made up, and the phone numbers use the 555-01xx range reserved for fiction.
// Ratings and reviews stay empty on purpose (the templates then leave those sections out): we never
// show reviews nobody wrote.

const weekdays = [
  { days: "Mon – Fri", time: "7:30 AM – 6:00 PM" },
  { days: "Sat", time: "8:00 AM – 2:00 PM" },
];

/** Keyed by trade: the slug without its "-2" variant suffix. */
export const templateDemo = {
  plumbing: {
    name: "Copperline Plumbing",
    tagline: "Leaks, drains and water heaters, fixed right the first time.",
    city: "Austin, TX",
    phone: "(512) 555-0142",
    emergency: "YES",
    freeEstimates: "YES",
    services: {
      repair: ["Leak repair", "Burst pipe repair"],
      drain: ["Drain cleaning", "Sewer camera inspection"],
      water: ["Water heater installation"],
      install: ["Faucet and fixture installation"],
    },
    hours: weekdays,
    serviceArea: ["Austin", "Round Rock", "Pflugerville", "Cedar Park"],
    trustPoints: ["Upfront price before any work starts", "We clean up after every job", "Local and family-run"],
  },
  roofing: {
    name: "Ridgeway Roofing",
    tagline: "Roof repairs and full replacements, done by our own crew.",
    city: "Denver, CO",
    phone: "(303) 555-0187",
    freeInspections: "YES",
    services: {
      repair: ["Leak repair", "Storm damage repair"],
      replace: ["Full roof replacement"],
      inspect: ["Roof inspections"],
      exterior: ["Gutter installation"],
    },
    hours: weekdays,
    serviceArea: ["Denver", "Aurora", "Lakewood", "Littleton", "Arvada"],
    trustPoints: ["Written quote before work begins", "Photos of every repair", "Site cleared at the end of each day"],
  },
  electrician: {
    name: "Brightwire Electric",
    tagline: "Safe, tidy electrical work for homes and small businesses.",
    city: "Phoenix, AZ",
    phone: "(602) 555-0123",
    emergency: "YES",
    freeEstimates: "YES",
    services: {
      repairs: ["Troubleshooting and repairs", "Outlet and switch repair"],
      panels: ["Panel upgrades", "Whole-home rewiring"],
      lighting: ["Lighting installation"],
      power: ["EV charger installation"],
    },
    hours: weekdays,
    serviceArea: ["Phoenix", "Tempe", "Mesa", "Scottsdale", "Chandler"],
    trustPoints: ["Clear price before we start", "On time, or we call ahead", "We test everything before we leave"],
  },
  hvac: {
    name: "Northwind Heating & Air",
    tagline: "Heating and cooling repairs, installs and tune-ups.",
    city: "Columbus, OH",
    phone: "(614) 555-0168",
    emergency: "YES",
    services: {
      cooling: ["AC repair", "AC installation", "AC tune-ups"],
      heating: ["Furnace repair", "Heat pump installation", "Thermostat installation"],
    },
    hours: weekdays,
    serviceArea: ["Columbus", "Dublin", "Westerville", "Grove City"],
    trustPoints: ["Upfront, flat-rate pricing", "Same-day visits when we can", "Shoe covers in every home"],
  },
  landscaping: {
    name: "Greenfield Landscapes",
    tagline: "Lawns, gardens and patios, looked after all year.",
    city: "Raleigh, NC",
    phone: "(919) 555-0110",
    freeEstimates: "YES",
    services: {
      lawn: ["Weekly lawn mowing", "Aeration and overseeding"],
      garden: ["Garden bed planting", "Hedge and shrub trimming"],
      hardscape: ["Patios and walkways"],
      seasonal: ["Fall leaf clean-up"],
    },
    hours: weekdays,
    serviceArea: ["Raleigh", "Cary", "Apex", "Wake Forest", "Garner"],
    trustPoints: ["Same crew every visit", "Clippings hauled away", "Seasonal plans, no long contracts"],
  },
  "cleaning-services": {
    name: "Brightside Cleaning Co.",
    tagline: "Homes and offices cleaned top to bottom, on your schedule.",
    city: "Portland, OR",
    phone: "(503) 555-0131",
    freeQuotes: "YES",
    services: [
      {
        name: "Home cleaning",
        desc: "Weekly, every two weeks or monthly.",
        includes: ["Kitchen and bathrooms", "Dusting and vacuuming", "Floors mopped"],
      },
      { name: "Office cleaning", desc: "After hours, so the workday isn't interrupted." },
      { name: "Deep cleaning", desc: "Inside the oven, fridge and cabinets too." },
    ],
    hours: weekdays,
    serviceArea: ["Portland", "Beaverton", "Lake Oswego"],
    trustPoints: [
      "Same cleaner each visit",
      "Supplies brought with us",
      "Easy to reschedule",
      "Checklist for every room",
    ],
  },
  "auto-repair": {
    name: "Keystone Auto Care",
    tagline: "Honest repairs and servicing for every make and model.",
    city: "Nashville, TN",
    address: "",
    phone: "(615) 555-0177",
    services: {
      maintenance: ["Oil changes", "Scheduled maintenance"],
      brakes: ["Brake repair", "Tires and alignment"],
      diagnostics: ["Check-engine diagnostics"],
      other: ["AC recharge"],
    },
    hours: weekdays,
    trustPoints: ["We call before any extra work", "Old parts shown on request", "Written estimate up front"],
  },
};

/**
 * Applies the sample content to a template's SITE object. Services keep each template's own group
 * and icon: grouped templates take the next name from their group's list, the others go in order.
 * Only fields the template already has are changed.
 */
export function applyDemo(site, demo) {
  const out = structuredClone(site);
  for (const [key, value] of Object.entries(demo)) {
    if (key === "services" || !(key in out)) continue;
    out[key] = structuredClone(value);
  }
  // Only as many trust points as the template asks for.
  if (Array.isArray(site.trustPoints)) out.trustPoints = demo.trustPoints.slice(0, site.trustPoints.length);

  if (Array.isArray(demo.services)) {
    out.services = site.services.map((s, i) => {
      const d = demo.services[i] ?? {};
      return {
        ...s,
        name: d.name ?? "",
        ...("desc" in s ? { desc: d.desc ?? "" } : {}),
        ...("includes" in s ? { includes: s.includes.length ? (d.includes ?? []) : [] } : {}),
      };
    });
  } else {
    const pools = structuredClone(demo.services);
    out.services = site.services.map((s) => ({ ...s, name: pools[s.group]?.shift() ?? "" }));
  }

  // No invented ratings or reviews, and the footer credits the studio.
  if ("rating" in out) out.rating = { value: "", count: "", url: "" };
  if ("reviews" in out) out.reviews = [];
  if ("studio" in out) out.studio = "StudioVertix";
  return out;
}
