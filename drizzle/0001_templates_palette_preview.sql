ALTER TABLE "templates" ADD COLUMN "description" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "templates" ADD COLUMN "default_palette_id" varchar(64) DEFAULT 'slate-minimal' NOT NULL;--> statement-breakpoint
ALTER TABLE "templates" ADD COLUMN "preview_image" text;