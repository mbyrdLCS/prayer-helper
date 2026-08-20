CREATE TYPE "public"."warrior_invite_status" AS ENUM('pending', 'accepted', 'approved', 'denied', 'revoked');--> statement-breakpoint
CREATE TABLE "warrior_invites" (
	"id" serial PRIMARY KEY NOT NULL,
	"inviter_id" text NOT NULL,
	"invitee_name" text,
	"email" text,
	"token" text NOT NULL,
	"status" "warrior_invite_status" DEFAULT 'pending' NOT NULL,
	"accepted_by" text,
	"accepted_at" timestamp with time zone,
	"decided_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "warrior_invites_token_uniq" ON "warrior_invites" USING btree ("token");--> statement-breakpoint
CREATE INDEX "warrior_invites_inviter_idx" ON "warrior_invites" USING btree ("inviter_id");--> statement-breakpoint
CREATE INDEX "warrior_invites_accepted_idx" ON "warrior_invites" USING btree ("accepted_by");