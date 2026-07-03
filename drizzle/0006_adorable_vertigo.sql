CREATE TABLE "card_backgrounds" (
	"id" serial PRIMARY KEY NOT NULL,
	"month_key" text NOT NULL,
	"label" text,
	"url" text NOT NULL,
	"created_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "card_backgrounds_month_idx" ON "card_backgrounds" USING btree ("month_key");