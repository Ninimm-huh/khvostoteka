import "dotenv/config";
import { defineConfig } from "drizzle-kit";
import { getDatabaseConfig } from "./src/server/db/connection";

const connection = getDatabaseConfig();

export default defineConfig({
  dialect: "postgresql",
  schema: ["./src/server/db/schema.ts", "./src/server/db/auth-schema.ts"],
  out: "./drizzle",
  dbCredentials: connection.url ? { url: connection.url } : { ...connection, ssl: false },
  casing: "snake_case",
});
