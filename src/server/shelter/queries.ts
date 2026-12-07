import { requireAdmin } from "../auth/guard";
import { db } from "../db";
import type { Shelter } from "../types";

export async function getShelter(): Promise<Shelter | null> {
  const shelter = await db.query.shelters.findFirst({
    orderBy: (shelter, { asc }) => asc(shelter.id),
  });
  return shelter ?? null;
}

export async function getShelterForEdit(): Promise<Shelter | null> {
  const { shelterId } = await requireAdmin();
  const shelter = await db.query.shelters.findFirst({
    where: (shelter, { eq }) => eq(shelter.id, shelterId),
  });
  return shelter ?? null;
}
