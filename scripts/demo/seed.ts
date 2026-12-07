import { createHash, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { and, eq, sql } from "drizzle-orm";
import { auth } from "../../src/server/auth/auth";
import { lockShelterAnimal } from "../../src/server/animals/access";
import { ageToBirthDate } from "../../src/server/animals/age";
import { db } from "../../src/server/db";
import { user } from "../../src/server/db/auth-schema";
import { adoptionRequests, animals, photos, shelters } from "../../src/server/db/schema";
import { purgeFailedUpload } from "../../src/server/photos/cleanup";
import { writePhoto } from "../../src/server/photos/storage";
import { demoAnimals } from "./data";

const demoRequests = [
  { key: "lyutik", name: "Анна", status: "new", comment: "Могу познакомиться с Лютиком в субботу?" },
  { key: "luna", name: "Иван", status: "in_progress", comment: "Хочу узнать, как Луна ведёт себя на прогулке." },
  { key: "dina", name: "Мария", status: "closed", comment: "Мы договорились с волонтёром о встрече." },
] as const;
const demoPhone = "+70000000000";

function demoKey(key: string) {
  const hash = createHash("sha256").update(`khvostoteka:demo:${key}`).digest("hex");
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-5${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

async function seedAnimals() {
  const assets = [...new Set(demoAnimals.map((animal) => animal.photo))];
  const bytesByAsset = new Map(await Promise.all(assets.map(async (asset) => [
    asset, await readFile(resolve("seed-photos", asset)),
  ] as const)));
  const written: string[] = [];

  try {
    return await db.transaction(async (tx) => {
      // Prevent concurrent seed runs from picking different shelters or inserting the same requests.
      await tx.execute(sql`select pg_advisory_xact_lock(59301418)`);
      const current = await tx.query.shelters.findFirst({
        columns: { id: true },
        orderBy: (shelter, { asc }) => asc(shelter.id),
      });
      const [shelter] = current ? [current] : await tx.insert(shelters).values({
        name: "Хвостотека — демо",
        address: "Чебоксары, демонстрационный адрес",
        phone: demoPhone,
        workingHours: "Ежедневно с 10:00 до 18:00",
      }).returning({ id: shelters.id });

      const animalIds = new Map<string, number>();
      const today = new Date();
      for (const { key, years, months, photo, ...fields } of demoAnimals) {
        const creationKey = demoKey(key);
        const existing = await tx.query.animals.findFirst({
          columns: { id: true },
          where: and(eq(animals.shelterId, shelter.id), eq(animals.creationKey, creationKey)),
        });
        const [animal] = existing ? [existing] : await tx.insert(animals).values({
          ...fields, shelterId: shelter.id, creationKey,
          birthDate: ageToBirthDate(years, months, today),
          birthDateExact: false,
        }).returning({ id: animals.id });
        if (existing && !await lockShelterAnimal(tx, animal.id, shelter.id)) {
          throw new Error("Питомец был удалён во время наполнения базы");
        }
        animalIds.set(key, animal.id);

        const currentPhoto = await tx.query.photos.findFirst({
          where: eq(photos.animalId, animal.id), columns: { fileName: true },
        });
        if (currentPhoto) continue;

        const fileName = `${randomUUID()}.jpg`;
        await writePhoto(fileName, bytesByAsset.get(photo)!, written);
        await tx.insert(photos).values({ animalId: animal.id, fileName, position: 1 });
      }

      for (const { key, ...request } of demoRequests) {
        const animalId = animalIds.get(key)!;
        const existing = await tx.query.adoptionRequests.findFirst({
          where: and(
            eq(adoptionRequests.animalId, animalId),
            eq(adoptionRequests.phone, demoPhone),
            eq(adoptionRequests.comment, request.comment),
          ),
          columns: { id: true },
        });
        if (!existing) await tx.insert(adoptionRequests).values({ ...request, animalId, phone: demoPhone });
      }
      return shelter.id;
    });
  } catch (error) {
    await purgeFailedUpload(written).catch(() => console.error("Не удалось очистить файлы после ошибки seed"));
    throw error;
  }
}

async function ensureDemoUser(
  shelterId: number, email: string, name: string, password: string, role: "admin" | "staff",
) {
  const existing = await db.query.user.findFirst({ where: eq(user.email, email) });
  if (existing) {
    if (existing.shelterId !== shelterId || existing.role !== role) {
      throw new Error(`Email ${email} уже занят другим аккаунтом`);
    }
    return;
  }
  await auth.api.createUser({
    body: { email, name, password, role: role === "admin" ? "admin" : undefined, data: { shelterId } },
  });
}

export async function seedDemo(adminPassword: string, staffPassword: string) {
  const shelterId = await seedAnimals();
  await ensureDemoUser(shelterId, "admin@example.test", "Демо-администратор", adminPassword, "admin");
  await ensureDemoUser(shelterId, "staff@example.test", "Демо-сотрудник", staffPassword, "staff");
}
