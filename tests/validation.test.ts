import { describe, expect, it } from "vitest";
import { ageToBirthDate, formatAge } from "../src/server/animals/age";
import { parseFilters } from "../src/server/animals/filters";
import { animalInputSchema } from "../src/server/animals/schemas";
import { getPhotoContentType } from "../src/server/photos/storage";
import { requestInputSchema } from "../src/server/requests/schemas";

describe("фильтры каталога", () => {
  it("собирает повторяющиеся параметры и пропускает ошибочные", () => {
    expect(parseFilters({
      species: "cat", sex: "wrong", size: ["small", "wrong", "large", "small"],
      age: ["under-1", "3-7"], name: " Лютик ", page: "2",
    })).toEqual({
      filters: { species: "cat", size: ["small", "large"], ageGroups: ["under-1", "3-7"], name: "Лютик" },
      page: 2,
    });
    expect(parseFilters({ name: "Лютик\0", page: "0" })).toEqual({ filters: {}, page: 1 });
  });
});

describe("возраст", () => {
  const today = new Date(2024, 2, 31);

  it("учитывает конец месяца при пересчёте возраста в дату", () => {
    expect(ageToBirthDate(0, 1, today)).toBe("2024-02-29");
    expect(ageToBirthDate(1, 1, today)).toBe("2023-02-28");
  });

  it("показывает точный и примерный возраст с русскими окончаниями", () => {
    expect(formatAge("2022-01-31", true, today)).toBe("31.01.2022 · 2 года 2 месяца");
    expect(formatAge("2022-01-31", false, today)).toBe("около 2 лет");
  });
});

describe("форма животного", () => {
  const fields = {
    name: " Лютик ", species: "cat", sex: "male", size: "small",
    isSterilized: false, isVaccinated: true, isChipped: false,
    goodWithKids: "unknown", goodWithCats: "yes", goodWithDogs: "unknown",
  };

  it("принимает дату и примерный возраст", () => {
    expect(animalInputSchema.parse({ ...fields, age: { mode: "exact", birthDate: ageToBirthDate(2, 0) } }))
      .toMatchObject({ name: "Лютик", birthDateExact: true });
    expect(animalInputSchema.parse({ ...fields, age: { mode: "approx", years: 1, months: 2 } }))
      .toMatchObject({ birthDate: ageToBirthDate(1, 2), birthDateExact: false });
  });

  it("отклоняет пустую кличку, дату в будущем и нулевой примерный возраст", () => {
    const future = new Date();
    future.setDate(future.getDate() + 1);
    const result = animalInputSchema.safeParse({
      ...fields, name: " ", age: { mode: "exact", birthDate: ageToBirthDate(0, 0, future) },
    });
    expect(result.error?.issues.map(({ path }) => path.join("."))).toEqual(["name", "age.birthDate"]);
    expect(animalInputSchema.safeParse({ ...fields, age: { mode: "approx", years: 0, months: 0 } }).success)
      .toBe(false);
  });
});

describe("форма заявки и файлы", () => {
  it.each(["+7 (999) 123-45-67", "89991234567"])("нормализует телефон %s", (phone) => {
    expect(requestInputSchema.parse({ name: "Анна", phone, consent: true }).phone).toBe("+79991234567");
  });

  it("отклоняет короткий телефон и заявку без согласия", () => {
    const result = requestInputSchema.safeParse({ name: "Анна", phone: "12345", consent: false });
    expect(result.error?.issues.map(({ path }) => path[0])).toEqual(["phone", "consent"]);
  });

  it("выдаёт MIME-тип только для допустимого имени фотографии", () => {
    const name = "f2ea6930-1cd6-4220-a2df-605c2f712b91";
    expect(getPhotoContentType(`${name}.webp`)).toBe("image/webp");
    for (const invalid of [`../${name}.jpg`, `${name}.svg`, `${name}.jpg\n`, "photo.jpg"]) {
      expect(getPhotoContentType(invalid)).toBeUndefined();
    }
  });
});
