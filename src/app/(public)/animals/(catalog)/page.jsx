import Catalog from "@/components/Catalog";
import { parseFilters } from "@/server/animals/filters";
import { getAnimals } from "@/server/animals/queries";

export const metadata = { title: "Каталог питомцев" };

export default async function AnimalsCatalogPage({ searchParams }) {
  const { filters, page } = parseFilters(await searchParams);
  const result = await getAnimals(filters, page);
  return <Catalog result={result} filters={{
    q: filters.name ?? "",
    kind: filters.species ?? "",
    sex: filters.sex ?? "",
    sizes: filters.size ?? [],
    ages: filters.ageGroups ?? [],
  }} />;
}
