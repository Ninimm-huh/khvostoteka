CREATE TYPE "public"."animal_status" AS ENUM('hidden', 'searching', 'reserved', 'adopted');--> statement-breakpoint
CREATE TYPE "public"."compatibility" AS ENUM('yes', 'no', 'unknown');--> statement-breakpoint
CREATE TYPE "public"."request_status" AS ENUM('new', 'in_progress', 'closed');--> statement-breakpoint
CREATE TYPE "public"."sex" AS ENUM('male', 'female');--> statement-breakpoint
CREATE TYPE "public"."size" AS ENUM('small', 'medium', 'large');--> statement-breakpoint
CREATE TYPE "public"."species" AS ENUM('cat', 'dog', 'other');--> statement-breakpoint
CREATE TABLE "adoption_request" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "adoption_request_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"animal_id" integer NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"comment" text,
	"status" "request_status" DEFAULT 'new' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "animal" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "animal_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"shelter_id" integer NOT NULL,
	"name" text NOT NULL,
	"species" "species" NOT NULL,
	"sex" "sex" NOT NULL,
	"birth_date" date NOT NULL,
	"birth_date_exact" boolean NOT NULL,
	"size" "size" NOT NULL,
	"status" "animal_status" DEFAULT 'hidden' NOT NULL,
	"breed" text,
	"color" text,
	"description" text,
	"health_notes" text,
	"is_sterilized" boolean DEFAULT false NOT NULL,
	"is_vaccinated" boolean DEFAULT false NOT NULL,
	"is_chipped" boolean DEFAULT false NOT NULL,
	"good_with_kids" "compatibility" DEFAULT 'unknown' NOT NULL,
	"good_with_cats" "compatibility" DEFAULT 'unknown' NOT NULL,
	"good_with_dogs" "compatibility" DEFAULT 'unknown' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "photo" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "photo_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"animal_id" integer NOT NULL,
	"file_name" text NOT NULL,
	"position" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "photo_fileName_unique" UNIQUE("file_name")
);
--> statement-breakpoint
CREATE TABLE "shelter" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "shelter_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"name" text NOT NULL,
	"address" text NOT NULL,
	"phone" text NOT NULL,
	"working_hours" text NOT NULL,
	"email" text,
	"vk_url" text,
	"tg_url" text,
	"max_url" text
);
--> statement-breakpoint
ALTER TABLE "adoption_request" ADD CONSTRAINT "adoption_request_animal_id_animal_id_fk" FOREIGN KEY ("animal_id") REFERENCES "public"."animal"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "animal" ADD CONSTRAINT "animal_shelter_id_shelter_id_fk" FOREIGN KEY ("shelter_id") REFERENCES "public"."shelter"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "photo" ADD CONSTRAINT "photo_animal_id_animal_id_fk" FOREIGN KEY ("animal_id") REFERENCES "public"."animal"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "adoption_request_status_created_at_idx" ON "adoption_request" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "adoption_request_animal_id_idx" ON "adoption_request" USING btree ("animal_id");--> statement-breakpoint
CREATE INDEX "animal_status_species_idx" ON "animal" USING btree ("status","species");--> statement-breakpoint
CREATE INDEX "animal_shelter_id_updated_at_idx" ON "animal" USING btree ("shelter_id","updated_at");--> statement-breakpoint
CREATE INDEX "photo_animal_id_position_idx" ON "photo" USING btree ("animal_id","position");