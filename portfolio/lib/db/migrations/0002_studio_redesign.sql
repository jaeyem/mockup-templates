CREATE TYPE "public"."billing" AS ENUM('one_time', 'monthly');--> statement-breakpoint
CREATE TABLE "faqs" (
	"id" serial PRIMARY KEY NOT NULL,
	"question" varchar(200) NOT NULL,
	"answer" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pricing_packages" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(80) NOT NULL,
	"summary" text DEFAULT '' NOT NULL,
	"price_usd" integer NOT NULL,
	"price_php" integer,
	"is_from_price" boolean DEFAULT false NOT NULL,
	"billing" "billing" DEFAULT 'one_time' NOT NULL,
	"features" text[] DEFAULT '{}' NOT NULL,
	"is_highlighted" boolean DEFAULT false NOT NULL,
	"cta_label" varchar(60) DEFAULT 'Start a project' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"availability_on" boolean DEFAULT true NOT NULL,
	"availability_text" varchar(80) DEFAULT 'Available for projects' NOT NULL,
	"contact_email" varchar(254) DEFAULT '' NOT NULL,
	"socials" jsonb DEFAULT '{}'::jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "templates" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(120) NOT NULL,
	"name" varchar(120) NOT NULL,
	"business_type" varchar(60) NOT NULL,
	"description" text NOT NULL,
	"features" text[] DEFAULT '{}' NOT NULL,
	"starting_price" integer NOT NULL,
	"preview_image" text NOT NULL,
	"live_preview_url" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "templates_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "inquiries" ALTER COLUMN "business_name" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "inquiries" ALTER COLUMN "business_type" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "inquiries" ALTER COLUMN "budget_range" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "inquiries" ALTER COLUMN "timeline" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "inquiries" ADD COLUMN "package_id" integer;--> statement-breakpoint
ALTER TABLE "inquiries" ADD COLUMN "template_id" integer;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "result_stat" varchar(120);--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "platform" varchar(60);--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "image" text;--> statement-breakpoint
ALTER TABLE "testimonials" ADD COLUMN "avatar" text;--> statement-breakpoint
CREATE INDEX "templates_published_sort_idx" ON "templates" USING btree ("is_published","sort_order");--> statement-breakpoint
ALTER TABLE "inquiries" ADD CONSTRAINT "inquiries_package_id_pricing_packages_id_fk" FOREIGN KEY ("package_id") REFERENCES "public"."pricing_packages"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inquiries" ADD CONSTRAINT "inquiries_template_id_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."templates"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
-- Fill the new fields on the placeholder projects seeded by earlier versions. Rows you've edited are left alone.
UPDATE "projects" SET "platform" = 'Next.js' WHERE "platform" IS NULL AND "slug" IN ('aglugan', 'family-gift-exchange', 'aeronautical-3d-portfolio', 'vertixhub');--> statement-breakpoint
UPDATE "projects" SET "result_stat" = CASE "slug"
	WHEN 'aglugan' THEN '2 apps in one: riders and drivers'
	WHEN 'family-gift-exchange' THEN '1 tap to draw every name'
	WHEN 'aeronautical-3d-portfolio' THEN '3D models that turn in the browser'
	WHEN 'vertixhub' THEN 'Every product line on one site'
END WHERE "result_stat" IS NULL AND "slug" IN ('aglugan', 'family-gift-exchange', 'aeronautical-3d-portfolio', 'vertixhub');
--> statement-breakpoint
UPDATE "services" SET "image" = CASE "name"
	WHEN 'Ready-made design' THEN '/template-thumbs/landscaping.jpg'
	WHEN 'Business website' THEN '/template-thumbs/hvac.jpg'
	WHEN 'Online booking' THEN '/template-thumbs/auto-repair-2.jpg'
	WHEN 'Online shop' THEN '/placeholders/vertixhub-1.png'
	WHEN 'Custom web app' THEN '/placeholders/aglugan-1.png'
END WHERE "image" IS NULL AND "name" IN ('Ready-made design', 'Business website', 'Online booking', 'Online shop', 'Custom web app');
