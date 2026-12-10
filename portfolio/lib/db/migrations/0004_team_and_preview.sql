CREATE TABLE "team_members" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(120) NOT NULL,
	"role" varchar(80) DEFAULT 'Developer' NOT NULL,
	"photo" text,
	"short_bio" varchar(200) DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_visible" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
ALTER TABLE "templates" ALTER COLUMN "live_preview_url" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "pricing_packages" ADD COLUMN "price_aud" integer;--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "time_zone" varchar(64) DEFAULT 'Asia/Manila' NOT NULL;--> statement-breakpoint
UPDATE "templates" SET "preview_url_label" = '' WHERE "preview_url_label" = 'studiovertix.com/templates/' || "slug";