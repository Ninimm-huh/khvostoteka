import { z } from "zod";
import { requestStatusEnum } from "../db/schema";
import { russianPhoneSchema } from "../validation/phone";

const nameError = "Введите имя длиной от 2 до 50 символов";
const commentError = "Комментарий должен быть не длиннее 1000 символов";
const invalidCharacterError = "Поле содержит недопустимый символ";
const hasNoNullCharacter = (value: string) => !value.includes("\0");

export const requestInputSchema = z.object({
  name: z.string(nameError).trim().min(2, nameError).max(50, nameError)
    .refine(hasNoNullCharacter, invalidCharacterError),
  phone: russianPhoneSchema,
  comment: z.string(commentError).trim().max(1000, commentError)
    .refine(hasNoNullCharacter, invalidCharacterError).optional(),
  consent: z.literal(true, "Подтвердите согласие на обработку данных"),
});

export const requestStatusSchema = z.enum(requestStatusEnum.enumValues, "Выберите статус заявки");

export const requestStatusUpdateSchema = z.object({
  requestId: z.int32("Некорректный номер заявки").positive("Некорректный номер заявки"),
  status: requestStatusSchema,
});
