import { Inject, Injectable } from "@nestjs/common";
import { SQL_DATABASE, SqlDatabase } from "../../persistence/sql-database";
import { SessionRepository, StoredSession } from "./session.repository";

type SessionRow = {
  token: string;
  user_id: string;
};

@Injectable()
export class SqlSessionRepository implements SessionRepository {
  constructor(@Inject(SQL_DATABASE) private readonly db: SqlDatabase) {}

  async findByToken(token: string): Promise<StoredSession | undefined> {
    const row = await this.db.get<SessionRow>(
      "SELECT token, user_id FROM sessions WHERE token = ?",
      [token],
    );
    return row ? { token: row.token, userId: row.user_id } : undefined;
  }

  async save(session: StoredSession): Promise<void> {
    await this.db.run(
      `INSERT INTO sessions (token, user_id, created_at)
       VALUES (?, ?, ?)
       ON CONFLICT(token) DO UPDATE SET user_id = excluded.user_id`,
      [session.token, session.userId, new Date().toISOString()],
    );
  }

  async deleteByToken(token: string): Promise<void> {
    await this.db.run("DELETE FROM sessions WHERE token = ?", [token]);
  }

  async clear(): Promise<void> {
    await this.db.run("DELETE FROM sessions");
  }
}
