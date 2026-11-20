CREATE TABLE "mood_entries" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"local_date" date NOT NULL,
	"value" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "mood_entries" ADD CONSTRAINT "mood_entries_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "mood_entries_user_id_idx" ON "mood_entries" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "mood_entries_user_day_unique" ON "mood_entries" USING btree ("user_id","local_date");--> statement-breakpoint
ALTER PUBLICATION powersync ADD TABLE mood_entries;
