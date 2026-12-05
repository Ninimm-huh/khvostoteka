import { z } from "zod";
import { requestStatusEnum } from "../db/schema";

const nameError = "Введите имя длиной от 2 до 50 символов";
const phoneError = "Введите российский номер из 11 цифр, начиная с +7 или 8";
const commentError = "Комментарий должен быть не длиннее 1000 символов";
const invalidCharacterError = "Поле содержит недопустимый символ";
const hasNoNullCharacter = (value: string) => !value.includes("\0");

export const requestInputSchema = z.object({
  name: z.string(nameError).trim().min(2, nameError).max(50, nameError)
    .refine(hasNoNullCharacter, invalidCharacterError),
  phone: z.string(phoneError)
    .transform((value) => value.replace(/\D/g, ""))
    .pipe(z.string().regex(/^[78]\d{10}$/, phoneError))
    .transform((digits) => `+7${digits.slice(1)}`),
  comment: z.string(commentError).trim().max(1000, commentError)
    .refine(hasNoNullCharacter, invalidCharacterError).optional(),
  consent: z.literal(true, "Подтвердите согласие на обработку данных"),
});

export const requestStatusSchema = z.enum(requestStatusEnum.enumValues, "Выберите статус заявки");

export const requestStatusUpdateSchema = z.object({
  requestId: z.int32("Некорректный номер заявки").positive("Некорректный номер заявки"),
  status: requestStatusSchema,
});
