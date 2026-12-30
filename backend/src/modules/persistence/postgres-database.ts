import { Pool } from "pg";
import { SqlDatabase, SqlRow } from "./sql-database";

export class PostgresDatabase implements SqlDatabase {
  constructor(private readonly pool: Pool) {}

  static connect(databaseUrl: string): PostgresDatabase {
    return new PostgresDatabase(new Pool({ connectionString: databaseUrl }));
  }

  async exec(sql: string): Promise<void> {
    await this.pool.query(sql);
  }

  async run(sql: string, params: unknown[] = []): Promise<void> {
    await this.pool.query(toPostgresPlaceholders(sql), params);
  }

  async get<T extends SqlRow>(
    sql: string,
    params: unknown[] = [],
  ): Promise<T | undefined> {
    const result = await this.pool.query(toPostgresPlaceholders(sql), params);
    return (result.rows[0] as T | undefined) ?? undefined;
  }

  async all<T extends SqlRow>(
    sql: string,
    params: unknown[] = [],
  ): Promise<T[]> {
    const result = await this.pool.query(toPostgresPlaceholders(sql), params);
    return result.rows as T[];
  }

  async reload(): Promise<void> {
    return;
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}

function toPostgresPlaceholders(sql: string): string {
  let index = 0;
  return sql.replace(/\?/g, () => {
    index += 1;
    return `$${index}`;
  });
}
