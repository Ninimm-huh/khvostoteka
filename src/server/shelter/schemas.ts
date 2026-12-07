import { z } from "zod";
import { russianPhoneSchema } from "../validation/phone";

function requiredText(error: string) {
  return z.string(error).trim().min(1, error)
    .refine((value) => !value.includes("\0"), "Поле содержит недопустимый символ");
}

const optionalContact = z.string("Введите текст").trim().nullish().transform((value) => value || null);
const optionalEmail = optionalContact.pipe(z.email("Укажите корректный email").nullable());
const optionalUrl = optionalContact.pipe(z.url({
  protocol: /^https?$/,
  error: "Укажите ссылку, начинающуюся с http:// или https://",
}).nullable());

export const shelterInputSchema = z.object({
  name: requiredText("Укажите название приюта"),
  address: requiredText("Укажите адрес"),
  phone: russianPhoneSchema,
  workingHours: requiredText("Укажите часы работы"),
  email: optionalEmail,
  vkUrl: optionalUrl,
  tgUrl: optionalUrl,
  maxUrl: optionalUrl,
});

export type ShelterInput = z.input<typeof shelterInputSchema>;
