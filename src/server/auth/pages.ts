import { redirect } from "next/navigation";
import { getStaffSession } from "./guard";

export async function requireStaffPage() {
  const staff = await getStaffSession();
  if (!staff) redirect("/admin/login");
  return staff;
}

export async function requireAdminPage() {
  const staff = await requireStaffPage();
  if (staff.role !== "admin") redirect("/admin");
  return staff;
}
