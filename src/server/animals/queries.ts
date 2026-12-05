import { db } from "../db";
import { animals } from "../db/schema";
import type { AnimalCard, AnimalDetails, AnimalFilters, Paginated } from "../types";
import { formatAge } from "./age";
import { buildAnimalWhere } from "./filters";

const POSTGRES_INTEGER_MAX = 2_147_483_647;

function isValidAnimalId(id: number) {
  return Number.isInteger(id) && id > 0 && id <= POSTGRES_INTEGER_MAX;
}

export async function getAnimalById(id: number): Promise<AnimalDetails | null> {
  if (!isValidAnimalId(id)) return null;

  const animal = await db.query.animals.findFirst({
    where: (animal, { and, eq, ne }) =>
      and(eq(animal.id, id), ne(animal.status, "hidden")),
    columns: { shelterId: false, createdAt: false, updatedAt: false },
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
    photoUrls: photos.map((photo) => `/uploads/${encodeURIComponent(photo.fileName)}`),
  };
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
    const items: AnimalCard[] = [];

    if (offset < total) {
      const rows = await tx.query.animals.findMany({
        where,
        columns: {
          id: true, name: true, sex: true, status: true,
          birthDate: true, birthDateExact: true,
        },
        orderBy: (animal, { desc }) => [desc(animal.createdAt), desc(animal.id)],
        limit: pageSize,
        offset,
        with: {
          photos: {
            columns: { fileName: true },
            orderBy: (photo, { asc }) => [asc(photo.position), asc(photo.id)],
            limit: 1,
          },
        },
      });

      for (const animal of rows) {
        if (animal.status !== "searching" && animal.status !== "reserved") {
          throw new Error("Недопустимый статус животного в каталоге");
        }
        const cover = animal.photos[0];
        items.push({
          id: animal.id,
          name: animal.name,
          sex: animal.sex,
          status: animal.status,
          ageLabel: formatAge(animal.birthDate, animal.birthDateExact, today),
          coverUrl: cover ? `/uploads/${encodeURIComponent(cover.fileName)}` : null,
        });
      }
    }

    return { items, total, page: currentPage, pageSize };
  }, { isolationLevel: "repeatable read", accessMode: "read only" });
}
