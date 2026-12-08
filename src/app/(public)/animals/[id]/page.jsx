import { cache } from "react";
import { notFound } from "next/navigation";
import PetDetails from "@/components/PetDetails";
import { formatAge } from "@/server/animals/age";
import { getAnimalById } from "@/server/animals/queries";

const findAnimal = cache((id) => /^\d+$/.test(id) ? getAnimalById(Number(id)) : null);

export async function generateMetadata({ params }) {
  const animal = await findAnimal((await params).id);
  if (!animal) return { title: "Питомец не найден" };
  const origin = new URL(process.env.BETTER_AUTH_URL || "http://localhost:3000");
  const description = animal.description || `Познакомьтесь с питомцем ${animal.name}`;
  return {
    title: animal.name,
    description,
    openGraph: {
      title: `${animal.name} — Хвостотека`,
      description,
      images: animal.photoUrls[0] ? [new URL(animal.photoUrls[0], origin)] : [],
    },
  };
}

export default async function AnimalPage({ params }) {
  const animal = await findAnimal((await params).id);
  if (!animal) notFound();
  return <PetDetails animal={animal} ageLabel={formatAge(animal.birthDate, animal.birthDateExact)} />;
}
