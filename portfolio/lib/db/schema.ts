import { boolean, index, integer, jsonb, pgEnum, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const projectStatus = pgEnum("project_status", ["draft", "published"]);

export const inquiryStatus = pgEnum("inquiry_status", ["new", "contacted", "won", "lost"]);

export type GalleryImage = { url: string; alt: string };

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
    techStack: text("tech_stack").array().notNull().default([]),
    coverImage: text("cover_image"),
    gallery: jsonb("gallery").$type<GalleryImage[]>().notNull().default([]),
    liveUrl: text("live_url"),
    isFeatured: boolean("is_featured").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    status: projectStatus("status").notNull().default("draft"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("projects_status_sort_idx").on(t.status, t.sortOrder)],
);

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  description: text("description").notNull(),
  features: text("features").array().notNull().default([]),
  /** Whole currency units (for example 900 = $900). Null hides the price. */
  startingPrice: integer("starting_price"),
  timeline: varchar("timeline", { length: 60 }).notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  clientName: varchar("client_name", { length: 120 }).notNull(),
  businessName: varchar("business_name", { length: 160 }).notNull(),
  quote: text("quote").notNull(),
  projectId: integer("project_id").references(() => projects.id, { onDelete: "set null" }),
  isVisible: boolean("is_visible").notNull().default(false),
});

export const inquiries = pgTable(
  "inquiries",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 120 }).notNull(),
    businessName: varchar("business_name", { length: 160 }).notNull(),
    email: varchar("email", { length: 254 }).notNull(),
    phone: varchar("phone", { length: 40 }),
    businessType: varchar("business_type", { length: 60 }).notNull(),
    needs: text("needs").array().notNull().default([]),
    budgetRange: varchar("budget_range", { length: 60 }).notNull(),
    timeline: varchar("timeline", { length: 60 }).notNull(),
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
export type Service = typeof services.$inferSelect;
export type NewService = typeof services.$inferInsert;
export type Testimonial = typeof testimonials.$inferSelect;
export type NewTestimonial = typeof testimonials.$inferInsert;
export type Inquiry = typeof inquiries.$inferSelect;
export type NewInquiry = typeof inquiries.$inferInsert;
export type InquiryStatus = (typeof inquiryStatus.enumValues)[number];
