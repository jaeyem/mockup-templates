import { z } from "zod";
import { budgetRanges, businessTypes, projectCategories, timelines } from "@/lib/site";

/** An optional choice: one of the options, or "" for "not answered". */
const optionalChoice = <T extends readonly [string, ...string[]]>(options: T) => z.enum(options).or(z.literal(""));

/** Shared by the contact form (client) and the contact action (server). Only name, email and message are required. */
export const inquirySchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(120, "Keep your name under 120 characters."),
  email: z
    .string()
    .trim()
    .max(254, "Keep the email under 254 characters.")
    .pipe(z.email("Enter an email address like name@example.com.")),
  businessName: z.string().trim().max(160, "Keep the business name under 160 characters."),
  phone: z
    .string()
    .trim()
    .max(40, "Keep the phone number under 40 characters.")
    .refine((v) => v === "" || /^[+()\d\s.-]{6,}$/.test(v), "Enter a phone number using digits, spaces or +."),
  businessType: optionalChoice(businessTypes),
  packageId: z.number().int().positive().nullable(),
  templateId: z.number().int().positive().nullable(),
  budgetRange: optionalChoice(budgetRanges),
  timeline: optionalChoice(timelines),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a little more, at least a sentence.")
    .max(4000, "Keep the message under 4,000 characters."),
  /** Honeypot: hidden from people, filled in by bots. */
  website: z.string().max(500).optional(),
  /** When the form was rendered (ms since epoch). Submissions faster than a human could type are dropped. */
  startedAt: z.number().int().nonnegative(),
});

export type InquiryInput = z.infer<typeof inquirySchema>;

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\//.test(v), "Use a full web address starting with https://.")
  .refine((v) => v === "" || URL.canParse(v), "That web address isn't valid.");

const imagePath = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => v === "" || v.startsWith("/") || v.startsWith("https://"),
    "Use an uploaded image or an https:// address.",
  );

const slug = z
  .string()
  .trim()
  .min(1, "Enter a slug.")
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens, like my-project.");

const sortOrder = z.number().int().min(0).max(10_000);
const shortList = z.array(z.string().trim().min(1).max(200)).max(20);

export const projectSchema = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(160),
  slug,
  summary: z.string().trim().min(1, "Enter a one-sentence summary.").max(400),
  content: z.string().max(50_000),
  category: z.enum(projectCategories),
  resultStat: z.string().trim().max(120),
  techStack: z.array(z.string().trim().min(1).max(40)).max(20),
  platform: z.string().trim().max(60),
  coverImage: imagePath,
  gallery: z
    .array(z.object({ url: imagePath.refine((v) => v !== "", "Missing image."), alt: z.string().trim().max(200) }))
    .max(20),
  liveUrl: optionalUrl,
  isFeatured: z.boolean(),
  sortOrder,
  status: z.enum(["draft", "published"]),
});
export type ProjectInput = z.infer<typeof projectSchema>;

export const templateSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(120),
  slug,
  businessType: z.string().trim().min(1, "Enter the type of business, like Café or Plumbing.").max(60),
  description: z.string().trim().min(1, "Enter a one- or two-line description.").max(400),
  features: shortList,
  startingPrice: z.number().int().min(0).max(1_000_000),
  previewImage: imagePath.refine((v) => v !== "", "Add a full-page screenshot."),
  mobilePreviewImage: imagePath,
  previewUrlLabel: z.string().trim().max(120),
  accentColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Use a six-digit hex colour, like #2AA3D8.")
    .transform((v) => v.toLowerCase()),
  /** Empty for the template's own demo page; /previews/<file>.html for another one; https:// for an outside site. */
  livePreviewUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => v === "" || /^\/previews\/[a-z0-9-]+\.html$/.test(v) || (/^https:\/\//.test(v) && URL.canParse(v)),
      "Leave it empty, use a demo page like /previews/plumbing.html, or an https:// address.",
    ),
  sortOrder,
  isPublished: z.boolean(),
});
export type TemplateInput = z.infer<typeof templateSchema>;

export const serviceSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(120),
  description: z.string().trim().min(1, "Enter a description.").max(600),
  image: imagePath,
  sortOrder,
});
export type ServiceInput = z.infer<typeof serviceSchema>;

export const pricingSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(80),
  summary: z.string().trim().max(200),
  priceUsd: z.number().int().min(0).max(10_000_000),
  priceAud: z.number().int().min(0).max(10_000_000).nullable(),
  isFromPrice: z.boolean(),
  billing: z.enum(["one_time", "monthly"]),
  features: shortList,
  isHighlighted: z.boolean(),
  ctaLabel: z.string().trim().min(1, "Enter the button text.").max(60),
  sortOrder,
});
export type PricingInput = z.infer<typeof pricingSchema>;

export const faqSchema = z.object({
  question: z.string().trim().min(1, "Enter the question.").max(200),
  answer: z.string().trim().min(1, "Enter the answer.").max(2000),
  sortOrder,
});
export type FaqInput = z.infer<typeof faqSchema>;

export const testimonialSchema = z.object({
  clientName: z.string().trim().min(1, "Enter the client's name.").max(120),
  businessName: z.string().trim().min(1, "Enter the business name.").max(160),
  avatar: imagePath,
  quote: z.string().trim().min(1, "Enter the quote.").max(1200),
  projectId: z.number().int().positive().nullable(),
  isVisible: z.boolean(),
});
export type TestimonialInput = z.infer<typeof testimonialSchema>;

export const teamMemberSchema = z.object({
  name: z.string().trim().min(1, "Enter their name.").max(120),
  role: z.string().trim().min(1, "Enter their role, like Developer.").max(80),
  photo: imagePath,
  shortBio: z.string().trim().max(200, "Keep it to one line, under 200 characters."),
  sortOrder,
  isVisible: z.boolean(),
});
export type TeamMemberInput = z.infer<typeof teamMemberSchema>;

const socialUrl = optionalUrl;
export const settingsSchema = z.object({
  availabilityOn: z.boolean(),
  availabilityText: z.string().trim().min(1, "Enter the badge text.").max(80),
  contactEmail: z
    .string()
    .trim()
    .max(254)
    .refine((v) => v === "" || z.email().safeParse(v).success, "Enter an email address like name@example.com."),
  socials: z.object({
    facebook: socialUrl,
    instagram: socialUrl,
    linkedin: socialUrl,
    github: socialUrl,
    tiktok: socialUrl,
  }),
  timeZone: z
    .string()
    .trim()
    .min(1, "Enter a time zone, like Asia/Manila.")
    .max(64)
    .refine((v) => {
      try {
        new Intl.DateTimeFormat("en", { timeZone: v });
        return true;
      } catch {
        return false;
      }
    }, "Use a time zone name like Asia/Manila, America/New_York or Australia/Sydney."),
});
export type SettingsInput = z.infer<typeof settingsSchema>;

export const inquiryUpdateSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["new", "contacted", "won", "lost"]),
  notes: z.string().max(10_000),
  isRead: z.boolean(),
});

/** Splits "a, b, c" or one-per-line text into a trimmed list. */
export function toList(value: string): string[] {
  return value
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Splits one-per-line text into a trimmed list (commas allowed inside items). */
export function toLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}
