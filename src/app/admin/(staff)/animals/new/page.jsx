import AnimalEditor from "@/components/admin/AnimalEditor";
import { requireStaffPage } from "@/server/auth/pages";

export const metadata = { title: "Новое животное" };

export default async function NewAnimalPage() {
  await requireStaffPage();
  return <AnimalEditor />;
}
