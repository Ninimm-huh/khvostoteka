import { z } from "zod";

const passwordError = "Пароль должен содержать от 8 до 128 символов";
const passwordSchema = z.string(passwordError).min(8, passwordError).max(128, passwordError);
const emailSchema = z.email("Укажите корректный email");

export const staffIdSchema = z.string("Некорректный ID сотрудника")
  .min(1, "Некорректный ID сотрудника")
  .refine((value) => !value.includes("\0"), "Некорректный ID сотрудника");

export const createStaffSchema = z.object({
  name: z.string("Укажите имя").trim().min(1, "Укажите имя")
    .refine((value) => !value.includes("\0"), "Имя содержит недопустимый символ"),
  email: z.string("Укажите email").trim().toLowerCase().pipe(emailSchema),
  password: passwordSchema,
});

export const resetStaffPasswordSchema = z.object({
  staffId: staffIdSchema,
  password: passwordSchema,
});

export const staffBlockedSchema = z.object({
  staffId: staffIdSchema,
  blocked: z.boolean("Укажите, нужно ли заблокировать сотрудника"),
});

export type StaffInput = z.input<typeof createStaffSchema>;
