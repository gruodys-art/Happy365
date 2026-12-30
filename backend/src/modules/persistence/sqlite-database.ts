import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import initSqlJs, { Database, SqlJsStatic } from "sql.js";
import { SqlDatabase, SqlRow } from "./sql-database";

export class SqliteDatabase implements SqlDatabase {
  private constructor(
    private readonly SQL: SqlJsStatic,
    private db: Database,
    private readonly filePath: string,
  ) {}

  static async open(filePath: string): Promise<SqliteDatabase> {
    const SQL = await initSqlJs({
      locateFile: (file) => require.resolve(`sql.js/dist/${file}`),
    });
    const db = SqliteDatabase.load(SQL, filePath);
    return new SqliteDatabase(SQL, db, filePath);
  }

  async exec(sql: string): Promise<void> {
    this.db.exec(sql);
    this.persist();
  }

  async run(sql: string, params: unknown[] = []): Promise<void> {
    this.db.run(sql, params as never[]);
    this.persist();
  }

  async get<T extends SqlRow>(
    sql: string,
    params: unknown[] = [],
  ): Promise<T | undefined> {
    const statement = this.db.prepare(sql);
    statement.bind(params as never[]);
    const row = statement.step() ? (statement.getAsObject() as T) : undefined;
    statement.free();
    return row;
  }

  async all<T extends SqlRow>(sql: string, params: unknown[] = []): Promise<T[]> {
    const statement = this.db.prepare(sql);
    statement.bind(params as never[]);
    const rows: T[] = [];
    while (statement.step()) {
      rows.push(statement.getAsObject() as T);
    }
    statement.free();
    return rows;
  }

  async reload(): Promise<void> {
    this.db.close();
    this.db = SqliteDatabase.load(this.SQL, this.filePath);
  }

  async close(): Promise<void> {
    this.persist();
    this.db.close();
  }

  private persist(): void {
    mkdirSync(dirname(this.filePath), { recursive: true });
    writeFileSync(this.filePath, Buffer.from(this.db.export()));
  }

  private static load(SQL: SqlJsStatic, filePath: string): Database {
    if (existsSync(filePath)) {
      return new SQL.Database(readFileSync(filePath));
    }
    mkdirSync(dirname(filePath), { recursive: true });
    return new SQL.Database();
  }
}
