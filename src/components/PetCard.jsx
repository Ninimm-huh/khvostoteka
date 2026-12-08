import Image from "next/image";
import Link from "next/link";
import { asset } from "@/lib/presentation";
import { sexes } from "@/lib/presentation";
import { StatusBadge } from "./UI";

export default function PetCard({ animal, heading: Heading = "h2" }) {
  return (
    <Link href={`/animals/${animal.id}`} className="pet-card">
      <div className="pet-card-photo">
        {animal.coverUrl ? (
          <Image unoptimized width={800} height={600}
            src={animal.coverUrl}
            alt={`${animal.name}, фото 1`}
            loading="lazy"
          />
        ) : (
          <div className="photo-placeholder">
            <span className="photo-placeholder-paw" aria-hidden="true"
              style={{ maskImage: `url("${asset("paw-placeholder.svg")}")`, WebkitMaskImage: `url("${asset("paw-placeholder.svg")}")` }} />
            <span>Здесь пока нет фото</span>
          </div>
        )}
        <StatusBadge status={animal.status} />
      </div>
      <div className="pet-card-body">
        <Heading className="pet-card-name">{animal.name}</Heading>
        <p>
          {sexes[animal.sex]} · {animal.ageLabel}
        </p>
        <span className="pet-card-action">Познакомиться</span>
      </div>
    </Link>
  );
}

export function PetSkeletons() {
  return (
    <div className="pet-grid" aria-label="Загружаем питомцев" aria-busy="true">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="pet-card skeleton-card">
          <div className="skeleton skeleton-photo" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line short" />
        </div>
      ))}
    </div>
  );
}
