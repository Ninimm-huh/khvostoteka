import Image from "next/image";
import { notFound } from "next/navigation";
import { getAnimalById } from "@/server/animals/queries";
import { formatAge } from "@/server/animals/age";
import { sexes } from "@/lib/presentation";
import { Breadcrumbs, PageHeading } from "@/components/UI";
import ApplicationForm from "@/components/ApplicationForm";

export const metadata = { title: "Заявка на знакомство" };

export default async function ApplicationPage({ params }) {
  const { id } = await params;
  const animal = /^\d+$/.test(id) ? await getAnimalById(Number(id)) : null;
  if (!animal || animal.status !== "searching") notFound();
  return (
    <div className="container page-bottom">
      <Breadcrumbs
        items={[
          { label: "Каталог", to: "/animals" },
          { label: animal.name, to: `/animals/${id}` },
          { label: "Заявка" },
        ]}
      />
      <div className="standalone-form">
        <PageHeading title={`Знакомство с питомцем ${animal.name}`}>
          Оставьте контакты, чтобы договориться о встрече.
        </PageHeading>
        <div className="panel mini-pet">
          {animal.photoUrls[0] && (
            <Image unoptimized width={800} height={600} src={animal.photoUrls[0]} alt={animal.name} />
          )}
          <div>
            <h3>{animal.name}</h3>
            <p className="muted small">
              {sexes[animal.sex]} · {formatAge(animal.birthDate, animal.birthDateExact)}
            </p>
          </div>
        </div>
        <div className="panel">
          <ApplicationForm key={id} animal={animal} />
        </div>
      </div>
    </div>
  );
}
