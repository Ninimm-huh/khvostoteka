import { notFound } from "next/navigation";
import ShelterSettings from "@/components/admin/ShelterSettings";
import { requireAdminPage } from "@/server/auth/pages";
import { getShelterForEdit } from "@/server/shelter/queries";

export const metadata = { title: "Настройки приюта" };

export default async function ShelterSettingsPage() {
  await requireAdminPage();
  const shelter = await getShelterForEdit();
  if (!shelter) notFound();
  return <ShelterSettings shelter={shelter} />;
}
