export function getDatabaseConfig() {
  const url = process.env.DATABASE_URL;
  if (url) return { url };

  const { PGHOST: host, PGDATABASE: database, PGUSER: user, PGPASSWORD: password } = process.env;
  if (!host || !database || !user) {
    throw new Error("Задайте DATABASE_URL или PGHOST, PGDATABASE и PGUSER");
  }
  return { host, database, user, password, port: Number(process.env.PGPORT ?? 5432) };
}
