import { join } from "node:path";
import { PostgresDatabase } from "./postgres-database";
import { SCHEMA_STATEMENTS } from "./schema";
import { SqlDatabase } from "./sql-database";
import { SqliteDatabase } from "./sqlite-database";

export async function createSqlDatabase(): Promise<SqlDatabase> {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  const isProduction = process.env.NODE_ENV === "production";

  if (isProduction && !databaseUrl) {
    throw new Error(
      "DATABASE_URL is required in production so Happy365 can persist data in PostgreSQL.",
    );
  }

  const database = databaseUrl
    ? PostgresDatabase.connect(databaseUrl)
    : await SqliteDatabase.open(sqlitePath());

  for (const statement of SCHEMA_STATEMENTS) {
    await database.exec(statement);
  }

  return database;
}

export function sqlitePath(): string {
  if (process.env.SQLITE_PATH?.trim()) {
    return process.env.SQLITE_PATH.trim();
  }

  const fileName =
    process.env.HAPPY365_E2E === "1"
      ? "happy365-e2e.sqlite"
      : "happy365.sqlite";
  return join(process.cwd(), "data", fileName);
}
