"use server";

import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { fileTypeFromBuffer } from "file-type";
import { lockShelterAnimal } from "../animals/access";
import { isValidAnimalId } from "../animals/id";
import { revalidateAnimal } from "../animals/revalidate";
import { requireStaff } from "../auth/guard";
import { db } from "../db";
import { animals, photoFileDeletions, photos } from "../db/schema";
import type { ActionResult } from "../types";
import { purgeFailedUpload, purgeQueuedPhotos } from "./cleanup";
import { MAX_PHOTOS, photoDirectionSchema, photoFilesSchema } from "./schemas";
import { writePhoto } from "./storage";

const signInRequired = { ok: false, errors: { form: "Войдите как сотрудник приюта" } } as const;
const notFound = { ok: false, errors: { form: "Питомец или фото не найдены в вашем приюте" } } as const;

export async function uploadPhotos(animalId: number, form: FormData): Promise<ActionResult<null>> {
  const staff = await requireStaff().catch(() => null);
  if (!staff) return signInRequired;
  if (!isValidAnimalId(animalId)) return notFound;

  const files = photoFilesSchema.safeParse(form instanceof FormData ? form.getAll("photos") : []);
  if (!files.success) {
    const errors: Record<string, string> = {};
    for (const issue of files.error.issues) {
      const field = ["photos", ...issue.path].join(".");
      errors[field] ??= issue.message;
    }
    return { ok: false, errors };
  }

  const incoming: { fileName: string; bytes: Uint8Array }[] = [];
  for (const [index, file] of files.data.entries()) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = await fileTypeFromBuffer(bytes).catch(() => undefined);
    if (!type || !["jpg", "png", "webp"].includes(type.ext)) {
      return { ok: false, errors: { [`photos.${index}`]: "Загрузите фото в формате JPEG, PNG или WebP" } };
    }
    incoming.push({ fileName: `${randomUUID()}.${type.ext}`, bytes });
  }

  const written: string[] = [];
  let result: ActionResult<null>;
  try {
    result = await db.transaction(async (tx) => {
      if (!await lockShelterAnimal(tx, animalId, staff.shelterId)) return notFound;
      const existing = await tx.query.photos.findMany({
        where: eq(photos.animalId, animalId),
        columns: { position: true },
        orderBy: (photo, { desc }) => desc(photo.position),
      });
      if (existing.length + incoming.length > MAX_PHOTOS) {
        return { ok: false, errors: { photos: "У питомца может быть не больше 10 фото" } };
      }

      const lastPosition = existing[0]?.position ?? 0;
      for (const { fileName, bytes } of incoming) await writePhoto(fileName, bytes, written);
      await tx.insert(photos).values(incoming.map(({ fileName }, index) => ({
        animalId, fileName, position: lastPosition + index + 1,
      })));
      await tx.update(animals).set({ updatedAt: new Date() }).where(eq(animals.id, animalId));
      return { ok: true, data: null };
    });
  } catch {
    await purgeFailedUpload(written).catch(() => console.error("Не удалось очистить файлы после ошибки загрузки"));
    return { ok: false, errors: { photos: "Не удалось загрузить фото. Попробуйте ещё раз" } };
  }

  if (result.ok) revalidateAnimal(animalId);
  return result;
}

export async function movePhoto(id: number, direction: "up" | "down"): Promise<ActionResult<null>> {
  const staff = await requireStaff().catch(() => null);
  if (!staff) return signInRequired;
  if (!isValidAnimalId(id)) return notFound;
  const result = photoDirectionSchema.safeParse(direction);
  if (!result.success) return { ok: false, errors: { direction: result.error.issues[0].message } };

  let animalId;
  try {
    animalId = await db.transaction(async (tx) => {
      const photo = await tx.query.photos.findFirst({
        where: eq(photos.id, id),
        columns: { animalId: true },
      });
      if (!photo || !await lockShelterAnimal(tx, photo.animalId, staff.shelterId)) return null;

      const ordered = await tx.query.photos.findMany({
        where: eq(photos.animalId, photo.animalId),
        columns: { id: true, position: true },
        orderBy: (photo, { asc }) => [asc(photo.position), asc(photo.id)],
      });
      const index = ordered.findIndex((photo) => photo.id === id);
      if (index === -1) return null;
      const neighborIndex = index + (result.data === "up" ? -1 : 1);
      const neighbor = ordered[neighborIndex];
      if (!neighbor) return photo.animalId;

      [ordered[index], ordered[neighborIndex]] = [neighbor, ordered[index]];
      for (const [position, item] of ordered.entries()) {
        if (item.position !== position + 1) {
          await tx.update(photos).set({ position: position + 1 }).where(eq(photos.id, item.id));
        }
      }
      await tx.update(animals).set({ updatedAt: new Date() }).where(eq(animals.id, photo.animalId));
      return photo.animalId;
    });
  } catch {
    return { ok: false, errors: { form: "Не удалось изменить порядок фото" } };
  }
  if (!animalId) return notFound;
  revalidateAnimal(animalId);
  return { ok: true, data: null };
}

export async function deletePhoto(id: number): Promise<ActionResult<null>> {
  const staff = await requireStaff().catch(() => null);
  if (!staff) return signInRequired;
  if (!isValidAnimalId(id)) return notFound;

  let deleted;
  try {
    deleted = await db.transaction(async (tx) => {
      const photo = await tx.query.photos.findFirst({
        where: eq(photos.id, id),
        columns: { animalId: true },
      });
      if (!photo || !await lockShelterAnimal(tx, photo.animalId, staff.shelterId)) return null;

      const [removed] = await tx.delete(photos)
        .where(and(eq(photos.animalId, photo.animalId), eq(photos.id, id)))
        .returning({ fileName: photos.fileName, animalId: photos.animalId });
      if (!removed) return null;
      await tx.insert(photoFileDeletions).values({ fileName: removed.fileName }).onConflictDoNothing();
      await tx.update(animals).set({ updatedAt: new Date() }).where(eq(animals.id, photo.animalId));
      return removed;
    });
  } catch {
    return { ok: false, errors: { form: "Не удалось удалить фото" } };
  }
  if (!deleted) return notFound;

  await purgeQueuedPhotos([deleted.fileName]).catch(() => console.error("Не удалось прочитать очередь удаления фото"));
  revalidateAnimal(deleted.animalId);
  return { ok: true, data: null };
}
