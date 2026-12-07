"use server";

import { and, eq, exists, gte, isNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { isValidAnimalId } from "../animals/id";
import { requireStaff } from "../auth/guard";
import { db } from "../db";
import { adoptionRequests, animals } from "../db/schema";
import type { ActionResult } from "../types";
import { requestInputSchema, requestStatusUpdateSchema } from "./schemas";

export async function createAdoptionRequest(
  animalId: number,
  form: FormData,
): Promise<ActionResult<null>> {
  const success = { ok: true, data: null } as const;
  const unavailable = { ok: false, errors: { form: "Этот питомец сейчас не принимает заявки" } } as const;
  if (!(form instanceof FormData)) {
    return { ok: false, errors: { form: "Проверьте данные формы" } };
  }
  if (form.get("website")) return success;
  if (!isValidAnimalId(animalId)) return unavailable;

  const consent = form.get("consent");
  const result = requestInputSchema.safeParse({
    name: form.get("name"),
    phone: form.get("phone"),
    comment: form.get("comment") ?? undefined,
    consent: consent === "on" || consent === "true",
  });
  if (!result.success) {
    const errors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      errors[String(issue.path[0])] ??= issue.message;
    }
    return { ok: false, errors };
  }

  const { name, phone, comment } = result.data;
  try {
    const response = await db.transaction(async (tx) => {
      // Serialize submissions and status changes for this animal until commit.
      const [animal] = await tx.select({ status: animals.status }).from(animals)
        .where(eq(animals.id, animalId)).for("update");
      if (animal?.status !== "searching") return unavailable;

      const duplicate = await tx.query.adoptionRequests.findFirst({
        columns: { id: true },
        where: and(
          eq(adoptionRequests.animalId, animalId),
          eq(adoptionRequests.name, name),
          eq(adoptionRequests.phone, phone),
          comment ? eq(adoptionRequests.comment, comment) : isNull(adoptionRequests.comment),
          gte(adoptionRequests.createdAt, sql`now() - interval '1 minute'`),
        ),
      });
      if (!duplicate) {
        await tx.insert(adoptionRequests).values({ animalId, name, phone, comment: comment || null });
      }
      return success;
    });
    if (response.ok) revalidatePath("/admin", "layout");
    return response;
  } catch {
    return { ok: false, errors: { form: "Не удалось отправить заявку. Попробуйте ещё раз" } };
  }
}

export async function setRequestStatus(
  requestId: number,
  status: string,
): Promise<ActionResult<null>> {
  const staff = await requireStaff().catch(() => null);
  if (!staff) {
    return { ok: false, errors: { form: "Войдите как сотрудник приюта" } };
  }

  const result = requestStatusUpdateSchema.safeParse({ requestId, status });
  if (!result.success) {
    const errors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      errors[String(issue.path[0])] ??= issue.message;
    }
    return { ok: false, errors };
  }

  try {
    const animalInShelter = db.select({ id: animals.id }).from(animals).where(and(
      eq(animals.id, adoptionRequests.animalId),
      eq(animals.shelterId, staff.shelterId),
    ));
    const [updated] = await db.update(adoptionRequests)
      .set({ status: result.data.status })
      .where(and(eq(adoptionRequests.id, result.data.requestId), exists(animalInShelter)))
      .returning({ id: adoptionRequests.id });
    if (!updated) {
      return { ok: false, errors: { form: "Заявка не найдена в вашем приюте" } };
    }
  } catch {
    return { ok: false, errors: { form: "Не удалось изменить статус. Попробуйте ещё раз" } };
  }

  revalidatePath("/admin", "layout");
  return { ok: true, data: null };
}
