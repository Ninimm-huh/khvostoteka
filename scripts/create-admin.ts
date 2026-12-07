import { z } from "zod";
import { auth } from "../src/server/auth/auth";
import { db } from "../src/server/db";
import { getShelter } from "../src/server/shelter/queries";

const adminInput = z.object({
  email: z.email("Укажи корректный email"),
  name: z.string().trim().min(1, "Укажи имя администратора"),
  password: z.string().min(8, "Укажи пароль от 8 символов в ADMIN_PASSWORD").max(128),
});

async function createAdmin() {
  const [email, name] = process.argv.slice(2);
  const input = adminInput.safeParse({ email, name, password: process.env.ADMIN_PASSWORD });
  if (!input.success) {
    console.error('Использование: pnpm create-admin email@example.com "Имя"');
    input.error.issues.forEach((issue) => console.error(`${issue.path.join(".")}: ${issue.message}`));
    process.exitCode = 1;
    return;
  }

  const shelter = await getShelter();
  if (!shelter) {
    console.error("Сначала добавь приют в базу");
    process.exitCode = 1;
    return;
  }

  await auth.api.createUser({
    body: { ...input.data, role: "admin", data: { shelterId: shelter.id } },
  });
  console.log(`Создан администратор ${input.data.email} для приюта №${shelter.id}`);
}

void createAdmin()
  .catch((error: unknown) => {
    console.error("Не удалось создать администратора. Проверь подключение к БД, миграции и email.");
    if (error instanceof Error && "statusCode" in error && typeof error.statusCode === "number") {
      console.error(`Код ответа Better Auth: ${error.statusCode}`);
    }
    process.exitCode = 1;
  })
  .finally(() => db.$client.end());
