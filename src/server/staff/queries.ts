import { asc, eq } from "drizzle-orm";
import { requireAdmin } from "../auth/guard";
import { db } from "../db";
import { user } from "../db/auth-schema";

export async function getStaff() {
  const { shelterId } = await requireAdmin();
  const rows = await db.select({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    banned: user.banned,
  }).from(user)
    .where(eq(user.shelterId, shelterId))
    .orderBy(asc(user.name), asc(user.id));

  return rows.map(({ banned, ...staff }) => ({ ...staff, blocked: banned ?? false }));
}
