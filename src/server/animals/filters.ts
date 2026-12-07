import { and, eq, gt, gte, ilike, inArray, lt, lte, or } from "drizzle-orm";
import { z } from "zod";
import { animals, sexEnum, sizeEnum, speciesEnum } from "../db/schema";
import type { AnimalFilters } from "../types";
import { getAgeCutoffs } from "./age";

type SearchParams = Record<string, string | string[] | undefined>;

const speciesSchema = z.enum(speciesEnum.enumValues);
const sexSchema = z.enum(sexEnum.enumValues);
const sizeSchema = z.enum(sizeEnum.enumValues);
const ageSchema = z.enum(["under-1", "1-3", "3-7", "over-7"]);
const nameSchema = z.string().trim().min(1).refine((name) => !name.includes("\0"));

function validValues<T extends string>(raw: SearchParams[string], schema: z.ZodType<T>) {
  const values = Array.isArray(raw) ? raw : [raw];
  const valid = new Set<T>();
  for (const value of values) {
    const result = schema.safeParse(value);
    if (result.success) valid.add(result.data);
  }
  return [...valid];
}

export function parseFilters(params: SearchParams): { filters: AnimalFilters; page: number } {
  const filters: AnimalFilters = {};
  const [species] = validValues(params.species, speciesSchema);
  const [sex] = validValues(params.sex, sexSchema);
  const sizes = validValues(params.size, sizeSchema);
  const ageGroups = validValues(params.age, ageSchema);
  const name = nameSchema.safeParse(params.name);

  if (species) filters.species = species;
  if (sex) filters.sex = sex;
  if (sizes.length) filters.size = sizes;
  if (ageGroups.length) filters.ageGroups = ageGroups;
  if (name.success) filters.name = name.data;

  const page = typeof params.page === "string" && /^\d+$/.test(params.page)
    ? Number(params.page)
    : 1;
  return { filters, page: Number.isSafeInteger(page) && page > 0 ? page : 1 };
}

export function buildAnimalWhere(filters: AnimalFilters, today = new Date()) {
  const conditions = [inArray(animals.status, ["searching", "reserved"])];
  if (filters.species) conditions.push(eq(animals.species, filters.species));
  if (filters.sex) conditions.push(eq(animals.sex, filters.sex));
  if (filters.size?.length) conditions.push(inArray(animals.size, filters.size));

  const name = buildAnimalNameWhere(filters.name);
  if (name) conditions.push(name);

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

export function buildAnimalNameWhere(raw: unknown) {
  const name = nameSchema.safeParse(raw);
  if (!name.success) return undefined;
  const literal = name.data.replace(/[\\%_]/g, "\\$&");
  return ilike(animals.name, `%${literal}%`);
}
