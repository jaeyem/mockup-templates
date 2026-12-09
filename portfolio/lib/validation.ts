import { z } from "zod";
import { budgetRanges, businessTypes, needsOptions, projectCategories, timelines } from "@/lib/site";

/** Shared by the contact form (client) and the contact action (server). */
export const inquirySchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(120, "Keep your name under 120 characters."),
  businessName: z
    .string()
    .trim()
    .min(1, "Enter your business name. If it doesn't have one yet, write what it does.")
    .max(160, "Keep the business name under 160 characters."),
  email: z
    .string()
    .trim()
    .max(254, "Keep the email under 254 characters.")
    .pipe(z.email("Enter an email address like name@example.com.")),
  phone: z
    .string()
    .trim()
    .max(40, "Keep the phone number under 40 characters.")
    .refine((v) => v === "" || /^[+()\d\s.-]{6,}$/.test(v), "Enter a phone number using digits, spaces or +."),
  businessType: z.enum(businessTypes, { error: "Choose the option closest to your business." }),
  needs: z.array(z.enum(needsOptions)).min(1, "Tick at least one thing you need."),
  budgetRange: z.enum(budgetRanges, { error: 'Choose a budget range, or "Not sure yet".' }),
  timeline: z.enum(timelines, { error: "Choose when you'd like to start." }),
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
  .refine((v) => v === "" || /^https:\/\/|^http:\/\//.test(v), "Use a full web address starting with https://.")
  .refine((v) => v === "" || URL.canParse(v), "That web address isn't valid.");

const imagePath = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => v === "" || v.startsWith("/") || v.startsWith("https://"),
    "Use an uploaded image or an https:// address.",
  );

export const projectSchema = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(160),
  slug: z
    .string()
    .trim()
    .min(1, "Enter a slug.")
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens, like my-project."),
  summary: z.string().trim().min(1, "Enter a one-sentence summary.").max(400),
  content: z.string().max(50_000),
  category: z.enum(projectCategories),
  techStack: z.array(z.string().trim().min(1).max(40)).max(20),
  coverImage: imagePath,
  gallery: z
    .array(z.object({ url: imagePath.refine((v) => v !== "", "Missing image."), alt: z.string().trim().max(200) }))
    .max(20),
  liveUrl: optionalUrl,
  isFeatured: z.boolean(),
  sortOrder: z.number().int().min(0).max(10_000),
  status: z.enum(["draft", "published"]),
});
export type ProjectInput = z.infer<typeof projectSchema>;

export const serviceSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(120),
  description: z.string().trim().min(1, "Enter a description.").max(600),
  features: z.array(z.string().trim().min(1).max(200)).max(20),
  startingPrice: z.number().int().min(0).max(10_000_000).nullable(),
  timeline: z.string().trim().min(1, "Enter a typical timeline.").max(60),
  sortOrder: z.number().int().min(0).max(10_000),
});
export type ServiceInput = z.infer<typeof serviceSchema>;

export const testimonialSchema = z.object({
  clientName: z.string().trim().min(1, "Enter the client's name.").max(120),
  businessName: z.string().trim().min(1, "Enter the business name.").max(160),
  quote: z.string().trim().min(1, "Enter the quote.").max(1200),
  projectId: z.number().int().positive().nullable(),
  isVisible: z.boolean(),
});
export type TestimonialInput = z.infer<typeof testimonialSchema>;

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
