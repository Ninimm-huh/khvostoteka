export type { AnimalEditInput, AnimalInput } from "./animals/schemas";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; errors: Record<string, string> };

export type AnimalCard = {
  id: number;
  coverUrl: string | null;
  name: string;
  ageLabel: string;
  sex: "male" | "female";
  status: "searching" | "reserved";
};

export type Paginated<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
};

export type AgeGroup = "under-1" | "1-3" | "3-7" | "over-7";
type Size = "small" | "medium" | "large";

export type AnimalFilters = {
  species?: "cat" | "dog" | "other";
  sex?: "male" | "female";
  ageGroups?: AgeGroup[];
  size?: Size[];
  name?: string;
};

type Compatibility = "yes" | "no" | "unknown";

export type AnimalDetails = {
  id: number;
  name: string;
  species: "cat" | "dog" | "other";
  sex: "male" | "female";
  birthDate: string;
  birthDateExact: boolean;
  size: Size;
  status: "searching" | "reserved" | "adopted";
  breed: string | null;
  color: string | null;
  description: string | null;
  healthNotes: string | null;
  isSterilized: boolean;
  isVaccinated: boolean;
  isChipped: boolean;
  goodWithKids: Compatibility;
  goodWithCats: Compatibility;
  goodWithDogs: Compatibility;
  shelter: Shelter;
  photoUrls: string[];
};

export type Shelter = {
  id: number;
  name: string;
  address: string;
  phone: string;
  workingHours: string;
  email: string | null;
  vkUrl: string | null;
  tgUrl: string | null;
  maxUrl: string | null;
};

