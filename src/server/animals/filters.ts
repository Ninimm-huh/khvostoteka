import { and, eq, gt, gte, ilike, inArray, lt, lte, or } from "drizzle-orm";
import { animals } from "../db/schema";
import type { AnimalFilters } from "../types";
import { getAgeCutoffs } from "./age";

export function buildAnimalWhere(filters: AnimalFilters, today = new Date()) {
  const conditions = [inArray(animals.status, ["searching", "reserved"])];
  if (filters.species) conditions.push(eq(animals.species, filters.species));
  if (filters.sex) conditions.push(eq(animals.sex, filters.sex));
  if (filters.size?.length) conditions.push(inArray(animals.size, filters.size));

  const name = filters.name?.trim();
  if (name) {
    const literal = name.replace(/[\\%_]/g, "\\$&");
    conditions.push(ilike(animals.name, `%${literal}%`));
  }

  if (filters.ageGroups?.length) {
    const { one, three, seven } = getAgeCutoffs(today);
    const birth = animals.birthDate;
    const ranges = {
      "under-1": gt(birth, one),
      "1-3": and(gt(birth, three), lte(birth, one)),
      "3-7": and(gte(birth, seven), lte(birth, three)),
      "over-7": lt(birth, seven),
    };
    return and(...conditions, or(...filters.ageGroups.map((group) => ranges[group])));
  }
  return and(...conditions);
}
