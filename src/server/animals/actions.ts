"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireStaff } from "../auth/guard";
import { db } from "../db";
import { animals, photoFileDeletions, photos } from "../db/schema";
import { purgeQueuedPhotos } from "../photos/cleanup";
import type { ActionResult } from "../types";
import { lockShelterAnimal } from "./access";
import { isValidAnimalId } from "./id";
import { revalidateAnimal } from "./revalidate";
import { animalEditSchema, animalInputSchema, animalStatusSchema } from "./schemas";
import type { AnimalEditInput, AnimalInput } from "./schemas";

type AnimalChange = z.output<typeof animalEditSchema> | {
  status: z.output<typeof animalStatusSchema>;
};

const signInRequired = { ok: false, errors: { form: "Войдите как сотрудник приюта" } } as const;
const animalNotFound = { ok: false, errors: { form: "Питомец не найден в вашем приюте" } } as const;
const saveFailed = { ok: false, errors: { form: "Не удалось сохранить питомца. Попробуйте ещё раз" } } as const;
const creationKeySchema = z.uuid("Обновите форму и попробуйте ещё раз");

function fieldErrors(error: z.ZodError) {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    errors[issue.path.join(".") || "form"] ??= issue.message;
  }
  return errors;
}

export async function createAnimal(
  input: AnimalInput,
  creationKey: string,
): Promise<ActionResult<{ id: number }>> {
  const staff = await requireStaff().catch(() => null);
  if (!staff) return signInRequired;

  const validatedKey = creationKeySchema.safeParse(creationKey);
  if (!validatedKey.success) {
    return { ok: false, errors: { form: validatedKey.error.issues[0].message } };
  }
  const result = animalInputSchema.safeParse(input);
  if (!result.success) return { ok: false, errors: fieldErrors(result.error) };

  let animal;
  try {
    const [created] = await db.insert(animals)
      .values({ ...result.data, shelterId: staff.shelterId, creationKey: validatedKey.data })
      .onConflictDoNothing({ target: [animals.shelterId, animals.creationKey] })
      .returning({ id: animals.id });

    animal = created ?? await db.query.animals.findFirst({
      columns: { id: true },
      where: and(eq(animals.shelterId, staff.shelterId), eq(animals.creationKey, validatedKey.data)),
    });
  } catch {
    return saveFailed;
  }
  if (!animal) return saveFailed;

  revalidatePath("/admin", "layout");
  return { ok: true, data: animal };
}

export async function updateAnimal(id: number, input: AnimalEditInput): Promise<ActionResult<null>> {
  const staff = await requireStaff().catch(() => null);
  if (!staff) return signInRequired;
  if (!isValidAnimalId(id)) return animalNotFound;

  const result = animalEditSchema.safeParse(input);
  if (!result.success) return { ok: false, errors: fieldErrors(result.error) };

  return saveAnimalChanges(id, staff.shelterId, result.data);
}

export async function setAnimalStatus(id: number, status: string): Promise<ActionResult<null>> {
  const staff = await requireStaff().catch(() => null);
  if (!staff) return signInRequired;
  if (!isValidAnimalId(id)) return animalNotFound;

  const result = animalStatusSchema.safeParse(status);
  if (!result.success) return { ok: false, errors: { status: result.error.issues[0].message } };

  return saveAnimalChanges(id, staff.shelterId, { status: result.data });
}

export async function deleteAnimal(id: number): Promise<ActionResult<null>> {
  const staff = await requireStaff().catch(() => null);
  if (!staff) return signInRequired;
  if (!isValidAnimalId(id)) return animalNotFound;

  let fileNames;
  try {
    fileNames = await db.transaction(async (tx) => {
      if (!await lockShelterAnimal(tx, id, staff.shelterId)) return null;
      const photoFiles = await tx.select({ fileName: photos.fileName }).from(photos)
        .where(eq(photos.animalId, id));
      if (photoFiles.length) {
        await tx.insert(photoFileDeletions).values(photoFiles).onConflictDoNothing();
      }
      await tx.delete(animals).where(eq(animals.id, id));
      return photoFiles.map(({ fileName }) => fileName);
    });
  } catch {
    return { ok: false, errors: { form: "Не удалось удалить питомца" } };
  }
  if (!fileNames) return animalNotFound;

  await purgeQueuedPhotos(fileNames).catch(() => console.error("Не удалось прочитать очередь удаления фото"));
  revalidateAnimal(id);
  return { ok: true, data: null };
}

async function saveAnimalChanges(id: number, shelterId: number, changes: AnimalChange): Promise<ActionResult<null>> {
  try {
    const [updated] = await db.update(animals).set(changes)
      .where(and(eq(animals.id, id), eq(animals.shelterId, shelterId)))
      .returning({ id: animals.id });
    if (!updated) return animalNotFound;
  } catch {
    return saveFailed;
  }

  revalidateAnimal(id);
  return { ok: true, data: null };
}
