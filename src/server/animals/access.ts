import { and, eq } from "drizzle-orm";
import type { db } from "../db";
import { animals } from "../db/schema";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function lockShelterAnimal(tx: Transaction, animalId: number, shelterId: number) {
  const [animal] = await tx.select({ id: animals.id }).from(animals)
    .where(and(eq(animals.id, animalId), eq(animals.shelterId, shelterId)))
    .for("update");
  return animal;
}
