import { and, eq, type SQL } from "drizzle-orm";
import { requireStaff } from "../auth/guard";
import { db } from "../db";
import { animals } from "../db/schema";
import type { AnimalCard, AnimalDetails, AnimalFilters, Paginated } from "../types";
import { formatAge } from "./age";
import { buildAnimalNameWhere, buildAnimalWhere } from "./filters";
import { isValidAnimalId } from "./id";
import { animalStatusSchema } from "./schemas";

function photoUrl(fileName: string) {
  return `/uploads/${encodeURIComponent(fileName)}`;
}

export async function getAnimalById(id: number): Promise<AnimalDetails | null> {
  if (!isValidAnimalId(id)) return null;

  const animal = await db.query.animals.findFirst({
    where: (animal, { and, eq, ne }) =>
      and(eq(animal.id, id), ne(animal.status, "hidden")),
    columns: { shelterId: false, creationKey: false, createdAt: false, updatedAt: false },
    with: {
      shelter: true,
      photos: {
        columns: { fileName: true },
        orderBy: (photo, { asc }) => [asc(photo.position), asc(photo.id)],
      },
    },
  });

  if (!animal || animal.status === "hidden") return null;

  const { photos, status, ...details } = animal;
  return {
    ...details,
    status,
    photoUrls: photos.map((photo) => photoUrl(photo.fileName)),
  };
}

export async function getAnimalForEdit(id: number) {
  const { shelterId } = await requireStaff();
  if (!isValidAnimalId(id)) return null;

  return await db.query.animals.findFirst({
    where: and(eq(animals.id, id), eq(animals.shelterId, shelterId)),
    columns: { shelterId: false, creationKey: false },
    with: {
      photos: {
        columns: { id: true, fileName: true, position: true },
        orderBy: (photo, { asc }) => [asc(photo.position), asc(photo.id)],
      },
    },
  }) ?? null;
}

export async function getAdminAnimals({
  q,
  status,
  page = 1,
}: { q?: string; status?: string; page?: number } = {}) {
  const { shelterId } = await requireStaff();
  const parsedStatus = animalStatusSchema.safeParse(status);
  const where = and(
    eq(animals.shelterId, shelterId),
    parsedStatus.success ? eq(animals.status, parsedStatus.data) : undefined,
    buildAnimalNameWhere(q),
  );
  const pageSize = 20;
  const currentPage = Number.isSafeInteger(page) && page > 0 ? page : 1;
  const offset = (currentPage - 1) * pageSize;

  return db.transaction(async (tx) => {
    const total = await tx.$count(animals, where);
    const rows = offset < total ? await tx.query.animals.findMany({
      where,
      columns: { id: true, name: true, species: true, status: true, updatedAt: true },
      orderBy: (animal, { desc }) => [desc(animal.updatedAt), desc(animal.id)],
      limit: pageSize,
      offset,
      with: {
        photos: {
          columns: { fileName: true },
          orderBy: (photo, { asc }) => [asc(photo.position), asc(photo.id)],
          limit: 1,
        },
      },
    }) : [];
    const items = rows.map(({ photos, ...animal }) => ({
      ...animal,
      coverUrl: photos[0] ? photoUrl(photos[0].fileName) : null,
    }));
    return { items, total, page: currentPage, pageSize };
  }, { isolationLevel: "repeatable read", accessMode: "read only" });
}

async function readAnimalCards(
  connection: Pick<typeof db, "query">,
  where: SQL | undefined,
  limit: number,
  today: Date,
  offset = 0,
): Promise<AnimalCard[]> {
  const rows = await connection.query.animals.findMany({
    where,
    columns: {
      id: true, name: true, sex: true, status: true,
      birthDate: true, birthDateExact: true,
    },
    orderBy: (animal, { desc }) => [desc(animal.createdAt), desc(animal.id)],
    limit,
    offset,
    with: {
      photos: {
        columns: { fileName: true },
        orderBy: (photo, { asc }) => [asc(photo.position), asc(photo.id)],
        limit: 1,
      },
    },
  });

  return rows.map((animal): AnimalCard => {
    if (animal.status !== "searching" && animal.status !== "reserved") {
      throw new Error("Недопустимый статус животного в каталоге");
    }
    const cover = animal.photos[0];
    return {
      id: animal.id,
      name: animal.name,
      sex: animal.sex,
      status: animal.status,
      ageLabel: formatAge(animal.birthDate, animal.birthDateExact, today),
      coverUrl: cover ? photoUrl(cover.fileName) : null,
    };
  });
}

export async function getLatestAnimals(limit: number): Promise<AnimalCard[]> {
  if (!Number.isSafeInteger(limit) || limit <= 0) return [];
  return readAnimalCards(db, eq(animals.status, "searching"), limit, new Date());
}

const pageSize = 12;
export async function getAnimals(
  filters: AnimalFilters,
  page: number,
): Promise<Paginated<AnimalCard>> {
  const today = new Date();
  const where = buildAnimalWhere(filters, today);
  const currentPage = Number.isSafeInteger(page) && page > 0 ? page : 1;

  return db.transaction(async (tx) => {
    const total = await tx.$count(animals, where);
    const offset = (currentPage - 1) * pageSize;
    const items = offset < total
      ? await readAnimalCards(tx, where, pageSize, today, offset)
      : [];

    return { items, total, page: currentPage, pageSize };
  }, { isolationLevel: "repeatable read", accessMode: "read only" });
}
