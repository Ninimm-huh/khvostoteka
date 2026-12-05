import { headers } from "next/headers";
import { auth } from "./auth";

export async function requireStaff() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  if (!user || user.banned || (user.role !== "staff" && user.role !== "admin")) {
    throw new Error("Требуется вход сотрудника");
  }
  const { id: userId, shelterId, role } = user;
  if (!Number.isSafeInteger(shelterId) || shelterId <= 0) {
    throw new Error("У сотрудника не указан приют");
  }
  return { userId, shelterId, role };
}

export async function requireAdmin() {
  const staff = await requireStaff();
  if (staff.role !== "admin") {
    throw new Error("Требуются права администратора");
  }
  return staff;
}
