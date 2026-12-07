import { and, count, desc, eq } from "drizzle-orm";
import { requireStaff } from "../auth/guard";
import { db } from "../db";
import { adoptionRequests, animals } from "../db/schema";
import { requestStatusSchema } from "./schemas";

export async function getAdoptionRequests(status?: string) {
  const { shelterId } = await requireStaff();
  const filter = requestStatusSchema.safeParse(status);

  return db.select({
    id: adoptionRequests.id,
    animalId: animals.id,
    animalName: animals.name,
    name: adoptionRequests.name,
    phone: adoptionRequests.phone,
    comment: adoptionRequests.comment,
    status: adoptionRequests.status,
    createdAt: adoptionRequests.createdAt,
  })
    .from(adoptionRequests)
    .innerJoin(animals, eq(animals.id, adoptionRequests.animalId))
    .where(and(
      eq(animals.shelterId, shelterId),
      filter.success ? eq(adoptionRequests.status, filter.data) : undefined,
    ))
    .orderBy(
      desc(eq(adoptionRequests.status, "new")),
      desc(adoptionRequests.createdAt),
      desc(adoptionRequests.id),
    );
}

export async function getNewRequestsCount() {
  const { shelterId } = await requireStaff();
  const [result] = await db.select({ total: count() })
    .from(adoptionRequests)
    .innerJoin(animals, eq(animals.id, adoptionRequests.animalId))
    .where(and(
      eq(animals.shelterId, shelterId),
      eq(adoptionRequests.status, "new"),
    ));

  return result.total;
}
