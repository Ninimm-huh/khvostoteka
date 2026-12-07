import { z } from "zod";

export const MAX_PHOTOS = 10;

export const photoFilesSchema = z.array(z.file("Выберите файл")
  .min(1, "Файл пуст")
  .max(5 * 1024 * 1024, "Фото должно весить не больше 5 МБ"))
  .min(1, "Выберите хотя бы одно фото")
  .max(MAX_PHOTOS, "Можно загрузить не больше 10 фото");

export const photoDirectionSchema = z.enum(["up", "down"], "Выберите направление");
