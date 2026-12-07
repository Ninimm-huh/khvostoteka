import { relations } from "drizzle-orm";
import {
  pgEnum,
  pgTable,
  text,
  integer,
  date,
  boolean,
  timestamp,
  index,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const speciesEnum = pgEnum("species", ["cat", "dog", "other"]);
export const sexEnum = pgEnum("sex", ["male", "female"]);
export const sizeEnum = pgEnum("size", ["small", "medium", "large"]);
export const animalStatusEnum = pgEnum("animal_status", [
  "hidden",
  "searching",
  "reserved",
  "adopted",
]);
export const compatibilityEnum = pgEnum("compatibility", [
  "yes",
  "no",
  "unknown",
]);
export const requestStatusEnum = pgEnum("request_status", [
  "new",
  "in_progress",
  "closed",
]);

export const shelters = pgTable("shelter", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull(),
  address: text().notNull(),
  phone: text().notNull(),
  workingHours: text().notNull(),
  email: text(),
  vkUrl: text(),
  tgUrl: text(),
  maxUrl: text(),
});

export const animals = pgTable(
  "animal",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    shelterId: integer()
      .references(() => shelters.id, {
        onDelete: "restrict",
      })
      .notNull(),
    name: text().notNull(),
    species: speciesEnum().notNull(),
    sex: sexEnum().notNull(),
    birthDate: date().notNull(),
    birthDateExact: boolean().notNull(),
    size: sizeEnum().notNull(),
    status: animalStatusEnum().default("hidden").notNull(),
    creationKey: uuid(),
    breed: text(),
    color: text(),
    description: text(),
    healthNotes: text(),
    isSterilized: boolean().default(false).notNull(),
    isVaccinated: boolean().default(false).notNull(),
    isChipped: boolean().default(false).notNull(),
    goodWithKids: compatibilityEnum().default("unknown").notNull(),
    goodWithCats: compatibilityEnum().default("unknown").notNull(),
    goodWithDogs: compatibilityEnum().default("unknown").notNull(),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp({ withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("animal_status_species_idx").on(t.status, t.species),
    index("animal_shelter_id_updated_at_idx").on(t.shelterId, t.updatedAt),
    uniqueIndex("animal_shelter_creation_key_uidx").on(t.shelterId, t.creationKey),
  ],
);

export const photos = pgTable(
  "photo",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    animalId: integer()
      .references(() => animals.id, { onDelete: "cascade" })
      .notNull(),
    fileName: text().unique().notNull(),
    position: integer().notNull(),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("photo_animal_id_position_idx").on(t.animalId, t.position)],
);

export const adoptionRequests = pgTable(
  "adoption_request",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    animalId: integer()
      .references(() => animals.id, { onDelete: "cascade" })
      .notNull(),
    name: text().notNull(),
    phone: text().notNull(),
    comment: text(),
    status: requestStatusEnum().default("new").notNull(),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp({ withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("adoption_request_status_created_at_idx").on(t.status, t.createdAt),
    index("adoption_request_animal_id_idx").on(t.animalId),
  ],
);

export const photoFileDeletions = pgTable("photo_file_deletion", {
  fileName: text().primaryKey(),
});

export const shelterRelations = relations(shelters, ({ many }) => ({
  animals: many(animals),
}));

export const animalRelations = relations(animals, ({ one, many }) => ({
  shelter: one(shelters, {
    fields: [animals.shelterId],
    references: [shelters.id],
  }),
  photos: many(photos),
  adoptionRequests: many(adoptionRequests),
}));

export const photoRelations = relations(photos, ({ one }) => ({
  animal: one(animals, {
    fields: [photos.animalId],
    references: [animals.id],
  }),
}));

export const adoptionRequestRelations = relations(
  adoptionRequests,
  ({ one }) => ({
    animal: one(animals, {
      fields: [adoptionRequests.animalId],
      references: [animals.id],
    }),
  }),
);
