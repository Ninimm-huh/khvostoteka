import { z } from "zod";
import {
  animalStatusEnum,
  compatibilityEnum,
  sexEnum,
  sizeEnum,
  speciesEnum,
} from "../db/schema";
import { ageToBirthDate } from "./age";

const noNullCharacter = (value: string) => !value.includes("\0");
const invalidCharacter = "Поле содержит недопустимый символ";
const compatibility = z.enum(compatibilityEnum.enumValues, "Выберите «да», «нет» или «неизвестно»");
const healthFlag = z.boolean("Укажите «да» или «нет»");
const yearsError = "Укажите целое число лет от 0 до 30";
const monthsError = "Укажите целое число месяцев от 0 до 11";

function optionalText(max: number) {
  return z.string("Введите текст").trim().max(max, `Не больше ${max} символов`)
    .refine(noNullCharacter, invalidCharacter)
    .nullish()
    .transform((value) => value || null);
}

const ageSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("exact"),
    birthDate: z.iso.date("Укажите дату в формате ГГГГ-ММ-ДД"),
  }),
  z.object({
    mode: z.literal("approx"),
    years: z.int(yearsError).min(0, yearsError).max(30, yearsError),
    months: z.int(monthsError).min(0, monthsError).max(11, monthsError),
  }),
]).transform((age, ctx) => {
  const today = new Date();
  if (age.mode === "exact") {
    if (age.birthDate > ageToBirthDate(0, 0, today) || age.birthDate < ageToBirthDate(30, 0, today)) {
      ctx.addIssue({
        code: "custom",
        path: ["birthDate"],
        message: "Дата должна быть за последние 30 лет",
      });
      return z.NEVER;
    }
    return { birthDate: age.birthDate, birthDateExact: true };
  }

  if (age.years === 0 && age.months === 0) {
    ctx.addIssue({ code: "custom", path: ["months"], message: "Укажите возраст от одного месяца" });
    return z.NEVER;
  }
  return {
    birthDate: ageToBirthDate(age.years, age.months, today),
    birthDateExact: false,
  };
});

const animalFieldsSchema = z.object({
  name: z.string("Укажите кличку").trim().min(1, "Укажите кличку").max(50, "Не больше 50 символов")
    .refine(noNullCharacter, invalidCharacter),
  species: z.enum(speciesEnum.enumValues, "Выберите вид животного"),
  sex: z.enum(sexEnum.enumValues, "Выберите пол животного"),
  size: z.enum(sizeEnum.enumValues, "Выберите размер животного"),
  age: ageSchema,
  breed: optionalText(50),
  color: optionalText(50),
  description: optionalText(2000),
  healthNotes: optionalText(500),
  isSterilized: healthFlag,
  isVaccinated: healthFlag,
  isChipped: healthFlag,
  goodWithKids: compatibility,
  goodWithCats: compatibility,
  goodWithDogs: compatibility,
});

export const animalStatusSchema = z.enum(animalStatusEnum.enumValues, "Выберите статус животного");

export const animalInputSchema = animalFieldsSchema.transform(({ age, ...fields }) => ({
  ...fields,
  ...age,
}));

export const animalEditSchema = animalFieldsSchema.partial({ age: true }).extend({
  status: animalStatusSchema.optional(),
}).transform(
  ({ age, ...fields }) => ({ ...fields, ...age }),
);

export type AnimalInput = z.input<typeof animalInputSchema>;
export type AnimalEditInput = z.input<typeof animalEditSchema>;
