import { db } from "../db";
import type { Shelter } from "../types";

export async function getShelter(): Promise<Shelter | null> {
  const shelter = await db.query.shelters.findFirst({
    orderBy: (shelter, { asc }) => asc(shelter.id),
  });
  return shelter ?? null;
}
