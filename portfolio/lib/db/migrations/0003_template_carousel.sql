ALTER TABLE "templates" ADD COLUMN "mobile_preview_image" text;--> statement-breakpoint
ALTER TABLE "templates" ADD COLUMN "preview_url_label" varchar(120) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "templates" ADD COLUMN "accent_color" varchar(7) DEFAULT '#ff6b2c' NOT NULL;--> statement-breakpoint
-- Fill the new columns for the seeded templates (only where an admin hasn't set them).
UPDATE "templates" SET "accent_color" = CASE "slug"
	WHEN 'plumbing' THEN '#2aa3d8'
	WHEN 'plumbing-2' THEN '#facc15'
	WHEN 'roofing' THEN '#e07a1f'
	WHEN 'roofing-2' THEN '#2e9e5b'
	WHEN 'electrician' THEN '#6d63f0'
	WHEN 'electrician-2' THEN '#3b6ef5'
	WHEN 'hvac' THEN '#5b8def'
	WHEN 'hvac-2' THEN '#e05a2b'
	WHEN 'landscaping' THEN '#a3e635'
	WHEN 'landscaping-2' THEN '#5fa37a'
	WHEN 'cleaning-services' THEN '#14b8a6'
	WHEN 'cleaning-services-2' THEN '#60a5fa'
	WHEN 'auto-repair' THEN '#e03131'
	WHEN 'auto-repair-2' THEN '#f59e0b'
END
WHERE "slug" IN ('plumbing', 'plumbing-2', 'roofing', 'roofing-2', 'electrician', 'electrician-2', 'hvac', 'hvac-2', 'landscaping', 'landscaping-2', 'cleaning-services', 'cleaning-services-2', 'auto-repair', 'auto-repair-2') AND "accent_color" = '#ff6b2c';--> statement-breakpoint
UPDATE "templates" SET "mobile_preview_image" = '/template-shots-mobile/' || "slug" || '.jpg'
WHERE "slug" IN ('plumbing', 'plumbing-2', 'roofing', 'roofing-2', 'electrician', 'electrician-2', 'hvac', 'hvac-2', 'landscaping', 'landscaping-2', 'cleaning-services', 'cleaning-services-2', 'auto-repair', 'auto-repair-2') AND "mobile_preview_image" IS NULL;--> statement-breakpoint
UPDATE "templates" SET "preview_url_label" = 'studiovertix.com/templates/' || "slug"
WHERE "preview_url_label" = '';
