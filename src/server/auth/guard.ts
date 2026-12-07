import { headers } from "next/headers";
import { cache } from "react";
import { auth } from "./auth";

export const getStaffSession = cache(async function getStaffSession() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  if (!user || user.banned || (user.role !== "staff" && user.role !== "admin")) {
    return null;
  }
  const { id: userId, shelterId, role, name } = user;
  if (!Number.isSafeInteger(shelterId) || shelterId <= 0) {
    return null;
  }
  return { userId, shelterId, role, name };
});

export async function requireStaff() {
  const staff = await getStaffSession();
  if (!staff) throw new Error("Требуется вход сотрудника");
  const { userId, shelterId, role } = staff;
  return { userId, shelterId, role };
}

export async function requireAdmin() {
  const staff = await requireStaff();
  if (staff.role !== "admin") {
    throw new Error("Требуются права администратора");
  }
  return staff;
}
