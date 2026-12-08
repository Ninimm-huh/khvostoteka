import StaffDirectory from "@/components/admin/StaffDirectory";
import { requireAdminPage } from "@/server/auth/pages";
import { getStaff } from "@/server/staff/queries";

export const metadata = { title: "Сотрудники" };

export default async function StaffPage() {
  const admin = await requireAdminPage();
  return <StaffDirectory staff={await getStaff()} currentUserId={admin.userId} />;
}
