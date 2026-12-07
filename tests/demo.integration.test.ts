import { mkdtemp, readdir, rmdir, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { seedDemo } from "../scripts/demo/seed";
import { getAnimals } from "../src/server/animals/queries";
import { auth } from "../src/server/auth/auth";
import { requireStaff } from "../src/server/auth/guard";
import { db } from "../src/server/db";
import { user } from "../src/server/db/auth-schema";
import { adoptionRequests, animals, photos, shelters } from "../src/server/db/schema";

vi.hoisted(() => {
  process.env.BETTER_AUTH_URL = "http://localhost:3000";
  process.env.BETTER_AUTH_SECRET = "vitest-only-secret-do-not-use-outside-this-test";
});

vi.mock("../src/server/db", async () => {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const schema = await import("../src/server/db/schema");
  const authSchema = await import("../src/server/db/auth-schema");
  const client = new PGlite();
  return { db: drizzle({ client, schema: { ...schema, ...authSchema }, casing: "snake_case" }) };
});

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

let photoDir: string;
const adminPassword = "test-admin-only";
const staffPassword = "test-staff-only";

beforeAll(async () => {
  photoDir = await mkdtemp(join(tmpdir(), "khvostoteka-seed-"));
  vi.stubEnv("UPLOAD_DIR", photoDir);
  // The mocked Drizzle instance uses PGlite instead of the application's pg pool.
  await migrate(db as unknown as Parameters<typeof migrate>[0], { migrationsFolder: "drizzle" });
  await seedDemo(adminPassword, staffPassword);
}, 30_000);

afterAll(async () => {
  vi.unstubAllEnvs();
  await (db.$client as unknown as { close(): Promise<void> }).close();
  if (!photoDir) return;
  for (const file of await readdir(photoDir)) await unlink(join(photoDir, file));
  await rmdir(photoDir);
});

it("повторно наполняет базу без дублей и создаёт действующие аккаунты", async () => {
  const files = (await readdir(photoDir)).sort();
  expect(files).toHaveLength(22);
  const description = "Описание от сотрудника";
  await db.update(animals).set({ description }).where(eq(animals.name, "Лютик"));
  await seedDemo("another-admin-password", "another-staff-password");

  expect(await db.$count(shelters)).toBe(1);
  expect(await db.$count(animals)).toBe(22);
  expect(await db.$count(photos)).toBe(22);
  expect(await db.$count(adoptionRequests)).toBe(3);
  expect(await db.$count(user)).toBe(2);
  expect((await readdir(photoDir)).sort()).toEqual(files);
  const lyutik = await db.query.animals.findFirst({ where: eq(animals.name, "Лютик") });
  expect(lyutik?.description).toBe(description);

  for (const [email, password, role] of [
    ["admin@example.test", adminPassword, "admin"],
    ["staff@example.test", staffPassword, "staff"],
  ]) {
    const login = await auth.api.signInEmail({ body: { email, password } });
    expect(login.user.role).toBe(role);
  }
}, 30_000);

it("показывает только публичные статусы и применяет фильтры вместе", async () => {
  const { total, items } = await getAnimals({}, 1);
  expect(total).toBe(18);
  expect(items).toHaveLength(12);
  expect(items.every(({ status }) => status === "searching" || status === "reserved")).toBe(true);

  const filtered = await getAnimals({
    species: "cat", sex: "male", size: ["small"], ageGroups: ["under-1"], name: "Лютик",
  }, 1);
  expect(filtered.items.map(({ name }) => name)).toEqual(["Лютик"]);
  expect(await getAnimals({ name: "Ирис" }, 1)).toMatchObject({ total: 0 });
  expect(await getAnimals({ name: "Дина" }, 1)).toMatchObject({ total: 0 });
  expect((await getAnimals({}, 2)).items).toHaveLength(6);
});

it("отклоняет доступ сотрудника без сессии", async () => {
  await expect(requireStaff()).rejects.toThrow("Требуется вход сотрудника");
});
