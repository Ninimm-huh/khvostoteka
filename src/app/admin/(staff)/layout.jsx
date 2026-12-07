import AdminShell from "@/components/AdminShell";
import { requireStaffPage } from "@/server/auth/pages";
import { getNewRequestsCount } from "@/server/requests/queries";
import { getShelter } from "@/server/shelter/queries";

export const metadata = { robots: { index: false, follow: false } };

export default async function StaffLayout({ children }) {
  const user = await requireStaffPage();
  const [requests, shelter] = await Promise.all([getNewRequestsCount(), getShelter()]);
  return <AdminShell user={{ name: user.name, role: user.role }} requests={requests} shelterName={shelter?.name ?? "Хвостотека"}>
    {children}
  </AdminShell>;
}
