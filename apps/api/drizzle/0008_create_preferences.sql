CREATE TABLE "notification_settings" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"type" text NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"default_offsets" jsonb NOT NULL,
	"insistence" text DEFAULT 'once' NOT NULL,
	"repeat_every_minutes" integer DEFAULT 30 NOT NULL,
	"tone" text DEFAULT 'discreet' NOT NULL,
	"time_of_day" text DEFAULT '09:00' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_preferences" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"appearance" text DEFAULT 'auto' NOT NULL,
	"text_size" text DEFAULT 'default' NOT NULL,
	"density" text DEFAULT 'comfortable' NOT NULL,
	"reduce_motion" boolean DEFAULT false NOT NULL,
	"home_summary" boolean DEFAULT false NOT NULL,
	"auto_escalate" boolean DEFAULT true NOT NULL,
	"auto_archive_days" integer DEFAULT 30 NOT NULL,
	"quiet_start" text,
	"quiet_end" text,
	"quiet_allows_important" boolean DEFAULT true NOT NULL,
	"locale" text
);
--> statement-breakpoint
ALTER TABLE "notification_settings" ADD CONSTRAINT "notification_settings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "notification_settings_user_id_idx" ON "notification_settings" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "notification_settings_user_type_unique" ON "notification_settings" USING btree ("user_id","type");--> statement-breakpoint
CREATE UNIQUE INDEX "user_preferences_user_unique" ON "user_preferences" USING btree ("user_id");--> statement-breakpoint
ALTER PUBLICATION powersync ADD TABLE user_preferences, notification_settings;
