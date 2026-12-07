ALTER TABLE "animal" ADD COLUMN "creation_key" uuid;--> statement-breakpoint
CREATE UNIQUE INDEX "animal_shelter_creation_key_uidx" ON "animal" USING btree ("shelter_id","creation_key");