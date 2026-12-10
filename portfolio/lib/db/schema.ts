import { boolean, index, integer, jsonb, pgEnum, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const projectStatus = pgEnum("project_status", ["draft", "published"]);

export const inquiryStatus = pgEnum("inquiry_status", ["new", "contacted", "won", "lost"]);

export const billing = pgEnum("billing", ["one_time", "monthly"]);

export type GalleryImage = { url: string; alt: string };

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const projects = pgTable(
  "projects",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull().unique(),
    title: varchar("title", { length: 160 }).notNull(),
    summary: text("summary").notNull(),
    /** Case study body, written in Markdown. */
    content: text("content").notNull().default(""),
    category: varchar("category", { length: 60 }).notNull(),
    /** One key number for the case card, like "40 screens" or "2x more bookings". */
    resultStat: varchar("result_stat", { length: 120 }),
    techStack: text("tech_stack").array().notNull().default([]),
    /** What it's built on, like "Next.js" or "Shopify". Counted on the home page. */
    platform: varchar("platform", { length: 60 }),
    coverImage: text("cover_image"),
    gallery: jsonb("gallery").$type<GalleryImage[]>().notNull().default([]),
    liveUrl: text("live_url"),
    isFeatured: boolean("is_featured").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    status: projectStatus("status").notNull().default("draft"),
    ...timestamps,
  },
  (t) => [index("projects_status_sort_idx").on(t.status, t.sortOrder)],
);

/** Ready-made website templates. The HTML for each lives in the repository's templates/ folder. */
export const templates = pgTable(
  "templates",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull().unique(),
    name: varchar("name", { length: 120 }).notNull(),
    businessType: varchar("business_type", { length: 60 }).notNull(),
    description: text("description").notNull(),
    features: text("features").array().notNull().default([]),
    /** Whole US dollars. */
    startingPrice: integer("starting_price").notNull(),
    /** A tall, full-page screenshot. It scrolls inside the preview frame. */
    previewImage: text("preview_image").notNull(),
    /** A tall, full-page screenshot at phone width, shown in the phone frame. Optional. */
    mobilePreviewImage: text("mobile_preview_image"),
    /** The page opened by "Live preview", like /previews/plumbing.html. */
    livePreviewUrl: text("live_preview_url").notNull(),
    /** The address shown in the carousel's browser bar. Display only. */
    previewUrlLabel: varchar("preview_url_label", { length: 120 }).notNull().default(""),
    /** Hex colour for the glow and shadow behind the preview, like #2AA3D8. */
    accentColor: varchar("accent_color", { length: 7 }).notNull().default("#ff6b2c"),
    sortOrder: integer("sort_order").notNull().default(0),
    isPublished: boolean("is_published").notNull().default(true),
    ...timestamps,
  },
  (t) => [index("templates_published_sort_idx").on(t.isPublished, t.sortOrder)],
);

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  description: text("description").notNull(),
  image: text("image"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const pricingPackages = pgTable("pricing_packages", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 80 }).notNull(),
  /** Who it suits, in one line. */
  summary: text("summary").notNull().default(""),
  /** Whole US dollars. */
  priceUsd: integer("price_usd").notNull(),
  /** Whole Philippine pesos. Null hides the peso price. */
  pricePhp: integer("price_php"),
  /** Shows "From" before the price, for work that's quoted per project. */
  isFromPrice: boolean("is_from_price").notNull().default(false),
  billing: billing("billing").notNull().default("one_time"),
  features: text("features").array().notNull().default([]),
  isHighlighted: boolean("is_highlighted").notNull().default(false),
  ctaLabel: varchar("cta_label", { length: 60 }).notNull().default("Start a project"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  clientName: varchar("client_name", { length: 120 }).notNull(),
  businessName: varchar("business_name", { length: 160 }).notNull(),
  /** Photo of the client. Shown in the hero's avatar stack. */
  avatar: text("avatar"),
  quote: text("quote").notNull(),
  projectId: integer("project_id").references(() => projects.id, { onDelete: "set null" }),
  isVisible: boolean("is_visible").notNull().default(false),
});

export const faqs = pgTable("faqs", {
  id: serial("id").primaryKey(),
  question: varchar("question", { length: 200 }).notNull(),
  answer: text("answer").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export type Socials = { facebook?: string; instagram?: string; linkedin?: string; tiktok?: string };

/** One row (id 1): settings the admin can change without a deploy. */
export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().default(1),
  availabilityOn: boolean("availability_on").notNull().default(true),
  availabilityText: varchar("availability_text", { length: 80 }).notNull().default("Available for projects"),
  contactEmail: varchar("contact_email", { length: 254 }).notNull().default(""),
  socials: jsonb("socials").$type<Socials>().notNull().default({}),
});

export const inquiries = pgTable(
  "inquiries",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    businessName: varchar("business_name", { length: 160 }),
    email: varchar("email", { length: 254 }).notNull(),
    phone: varchar("phone", { length: 40 }),
    businessType: varchar("business_type", { length: 60 }),
    packageId: integer("package_id").references(() => pricingPackages.id, { onDelete: "set null" }),
    templateId: integer("template_id").references(() => templates.id, { onDelete: "set null" }),
    needs: text("needs").array().notNull().default([]),
    budgetRange: varchar("budget_range", { length: 60 }),
    timeline: varchar("timeline", { length: 60 }),
    message: text("message").notNull(),
    status: inquiryStatus("status").notNull().default("new"),
    isRead: boolean("is_read").notNull().default(false),
    notes: text("notes").notNull().default(""),
    /** SHA-256 of the sender's IP plus AUTH_SECRET, used only for rate limiting. */
    ipHash: varchar("ip_hash", { length: 64 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("inquiries_created_idx").on(t.createdAt), index("inquiries_ip_created_idx").on(t.ipHash, t.createdAt)],
);

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type Template = typeof templates.$inferSelect;
export type NewTemplate = typeof templates.$inferInsert;
export type Service = typeof services.$inferSelect;
export type NewService = typeof services.$inferInsert;
export type PricingPackage = typeof pricingPackages.$inferSelect;
export type NewPricingPackage = typeof pricingPackages.$inferInsert;
export type Testimonial = typeof testimonials.$inferSelect;
export type NewTestimonial = typeof testimonials.$inferInsert;
export type Faq = typeof faqs.$inferSelect;
export type NewFaq = typeof faqs.$inferInsert;
export type SiteSettings = typeof siteSettings.$inferSelect;
export type Inquiry = typeof inquiries.$inferSelect;
export type NewInquiry = typeof inquiries.$inferInsert;
export type InquiryStatus = (typeof inquiryStatus.enumValues)[number];
