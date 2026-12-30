export const SQL_DATABASE = Symbol("SQL_DATABASE");

export type SqlRow = Record<string, unknown>;

export interface SqlDatabase {
  exec(sql: string): Promise<void>;
  run(sql: string, params?: unknown[]): Promise<void>;
  get<T extends SqlRow>(sql: string, params?: unknown[]): Promise<T | undefined>;
  all<T extends SqlRow>(sql: string, params?: unknown[]): Promise<T[]>;
  reload(): Promise<void>;
  close(): Promise<void>;
}
