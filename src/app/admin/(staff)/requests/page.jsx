import StaffRequests from "@/components/admin/StaffRequests";
import { requireStaffPage } from "@/server/auth/pages";
import { getAdoptionRequests } from "@/server/requests/queries";

export const metadata = { title: "Заявки" };

export default async function RequestsPage({ searchParams }) {
  await requireStaffPage();
  const { status } = await searchParams;
  const selected = typeof status === "string" && ["new", "in_progress", "closed"].includes(status) ? status : "";
  return <StaffRequests list={await getAdoptionRequests(selected)} status={selected} />;
}
