import { AnimalCard, AnimalDetails, AnimalFilters, Paginated } from "../types";
import { formatAge, getAgeGroup } from "./age";

const ExampleShelter: AnimalDetails["shelter"] = {
  id: 1,
  name: "cool_shelter",
  address: "hz chestno",
  phone: "very good",
  workingHours: "very much",
  email: "lalala@lala.la",
  vkUrl: "vk.ru",
  tgUrl: null,
  maxUrl: null,
};

const Zhuchka: AnimalDetails = {
  id: 1,
  name: "zhuchka",
  species: "dog",
  sex: "female",
  size: "small",
  birthDate: "2021-11-11",
  birthDateExact: true,
  status: "adopted",
  breed: null,
  color: null,
  description: null,
  healthNotes: null,
  isSterilized: true,
  isVaccinated: false,
  isChipped: true,
  goodWithKids: "yes",
  goodWithCats: "no",
  goodWithDogs: "unknown",
  shelter: ExampleShelter,
  photoUrls: [],
};

const Kubik: AnimalDetails = {
  id: 2,
  name: "kubik",
  species: "dog",
  sex: "male",
  size: "medium",
  birthDate: "2021-10-06",
  birthDateExact: false,
  status: "searching",
  breed: null,
  color: null,
  description: null,
  healthNotes: null,
  isSterilized: true,
  isVaccinated: true,
  isChipped: true,
  goodWithKids: "no",
  goodWithCats: "no",
  goodWithDogs: "yes",
  shelter: ExampleShelter,
  photoUrls: [],
};

const animalArr: AnimalDetails[] = [Zhuchka, Kubik];

export async function getAnimalById(id: number): Promise<AnimalDetails | null> {
  return animalArr.find((a) => a.id === id) ?? null;
}

const pageSize = 12;
export async function getAnimals(
  filters: AnimalFilters,
  page: number,
): Promise<Paginated<AnimalCard>> {
  const filteredAnimals = animalArr
    .filter((animal) => animal.status !== "adopted")
    .filter((animal) => matchesFilters(animal, filters));

  const total = filteredAnimals.length;
  const idx = (page - 1) * pageSize;
  const pageAnimals = filteredAnimals.slice(idx, idx + pageSize);
  const items = pageAnimals.map((a): AnimalCard => {
    if (a.status === "adopted") {
      throw new Error("Пристроенное животное не должно попасть в каталог");
    }
    return {
      id: a.id,
      name: a.name,
      sex: a.sex,
      status: a.status,
      coverUrl: a.photoUrls[0] ?? null,
      ageLabel: formatAge(a.birthDate, a.birthDateExact),
    };
  });

  return { items, total, page, pageSize };
}

function matchesFilters(animal: AnimalDetails, filters: AnimalFilters) {
  if (filters.species !== undefined && filters.species !== animal.species) {
    return false;
  }
  if (filters.sex !== undefined && filters.sex !== animal.sex) {
    return false;
  }
  if (filters.ageGroups?.length) {
    const animalAgeGroup = getAgeGroup(animal.birthDate);
    if (!filters.ageGroups.includes(animalAgeGroup)) return false;
  }
  return true;
}