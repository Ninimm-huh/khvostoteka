import { notFound } from "next/navigation";
import AnimalEditor from "@/components/admin/AnimalEditor";
import { requireStaffPage } from "@/server/auth/pages";
import { getAgeInMonths } from "@/server/animals/age";
import { getAnimalForEdit } from "@/server/animals/queries";

export const metadata = { title: "Редактирование анкеты" };

export default async function EditAnimalPage({ params }) {
  await requireStaffPage();
  const { id } = await params;
  const animal = /^\d+$/.test(id) ? await getAnimalForEdit(Number(id)) : null;
  if (!animal) notFound();
  const months = Math.max(0, getAgeInMonths(animal.birthDate));
  return <AnimalEditor key={animal.id} animal={animal} initialYears={Math.floor(months / 12)} initialMonths={months % 12} />;
}
