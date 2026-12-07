const POSTGRES_INTEGER_MAX = 2_147_483_647;

export function isValidAnimalId(id: number) {
  return Number.isInteger(id) && id > 0 && id <= POSTGRES_INTEGER_MAX;
}
