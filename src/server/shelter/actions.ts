"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "../auth/guard";
import { db } from "../db";
import { shelters } from "../db/schema";
import type { ActionResult } from "../types";
import { fieldErrors } from "../validation/field-errors";
import { shelterInputSchema, type ShelterInput } from "./schemas";

export async function updateShelter(input: ShelterInput): Promise<ActionResult<null>> {
  const admin = await requireAdmin().catch(() => null);
  if (!admin) return { ok: false, errors: { form: "Требуются права администратора" } };

  const result = shelterInputSchema.safeParse(input);
  if (!result.success) return { ok: false, errors: fieldErrors(result.error) };

  try {
    const [updated] = await db.update(shelters).set(result.data)
      .where(eq(shelters.id, admin.shelterId))
      .returning({ id: shelters.id });
    if (!updated) return { ok: false, errors: { form: "Приют не найден" } };
  } catch {
    return { ok: false, errors: { form: "Не удалось сохранить контакты. Попробуйте ещё раз" } };
  }

  revalidatePath("/", "layout");
  return { ok: true, data: null };
}
