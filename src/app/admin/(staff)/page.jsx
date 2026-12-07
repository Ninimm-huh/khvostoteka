import AnimalList from "@/components/admin/AnimalList";
import { requireStaffPage } from "@/server/auth/pages";
import { getAdminAnimals } from "@/server/animals/queries";

export const metadata = { title: "Животные" };

export default async function AnimalsAdminPage({ searchParams }) {
  await requireStaffPage();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const status = typeof params.status === "string" && ["hidden", "searching", "reserved", "adopted"].includes(params.status) ? params.status : "";
  const result = await getAdminAnimals({ q, status, page: Number(params.page) });
  return <AnimalList q={q} status={status} result={result} />;
}
