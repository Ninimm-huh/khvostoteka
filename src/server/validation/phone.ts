import { z } from "zod";

const phoneError = "Введите российский номер из 11 цифр, начиная с +7 или 8";

export const russianPhoneSchema = z.string(phoneError)
  .transform((value) => value.replace(/\D/g, ""))
  .pipe(z.string().regex(/^[78]\d{10}$/, phoneError))
  .transform((digits) => `+7${digits.slice(1)}`);
