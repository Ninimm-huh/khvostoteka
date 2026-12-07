import { notFound } from "next/navigation";
import PhotoManager from "@/components/admin/PhotoManager";
import { requireStaffPage } from "@/server/auth/pages";
import { getAnimalForEdit } from "@/server/animals/queries";

export const metadata = { title: "Фотографии питомца" };

export default async function AnimalPhotosPage({ params }) {
  await requireStaffPage();
  const { id } = await params;
  const animal = /^\d+$/.test(id) ? await getAnimalForEdit(Number(id)) : null;
  if (!animal) notFound();
  return <PhotoManager animal={{ id: animal.id, name: animal.name, photos: animal.photos }} />;
}
