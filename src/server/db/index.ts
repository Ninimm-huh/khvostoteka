import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as authSchema from "./auth-schema";
import { getDatabaseConfig } from "./connection";
import * as schema from "./schema";

function createDb() {
  const config = getDatabaseConfig();
  const pool = new Pool(config.url ? { connectionString: config.url } : config);
  return drizzle({ client: pool, schema: { ...schema, ...authSchema }, casing: "snake_case" });
}

const globalForDb = globalThis as unknown as {
  db?: ReturnType<typeof createDb>;
};

export const db = globalForDb.db ?? createDb();

if (process.env.NODE_ENV !== "production") globalForDb.db = db;
