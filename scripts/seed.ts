import { z } from "zod";
import { db } from "../src/server/db";
import { seedDemo } from "./demo/seed";

const passwords = z.object({
  DEMO_ADMIN_PASSWORD: z.string().min(8).max(128),
  DEMO_STAFF_PASSWORD: z.string().min(8).max(128),
});

async function main() {
  const result = passwords.safeParse(process.env);
  if (!result.success) {
    console.error("Задайте DEMO_ADMIN_PASSWORD и DEMO_STAFF_PASSWORD длиной от 8 до 128 символов.");
    process.exitCode = 1;
    return;
  }
  await seedDemo(result.data.DEMO_ADMIN_PASSWORD, result.data.DEMO_STAFF_PASSWORD);
  console.log("Демоданные готовы. Аккаунты admin@example.test и staff@example.test.");
}

void main().catch(() => {
  console.error("Не удалось наполнить базу. Проверьте миграции, доступ к UPLOAD_DIR и демо-аккаунты.");
  process.exitCode = 1;
}).finally(() => db.$client.end());
