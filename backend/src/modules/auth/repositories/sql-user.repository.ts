import { Inject, Injectable } from "@nestjs/common";
import { SQL_DATABASE, SqlDatabase } from "../../persistence/sql-database";
import { StoredUser } from "../domain/identity";
import { UserRepository } from "./user.repository";

type UserRow = {
  id: string;
  kind: "guest" | "google";
  browser_id: string | null;
  google_sub: string | null;
  email: string | null;
  display_name: string | null;
};

@Injectable()
export class SqlUserRepository implements UserRepository {
  constructor(@Inject(SQL_DATABASE) private readonly db: SqlDatabase) {}

  async findById(id: string): Promise<StoredUser | undefined> {
    const row = await this.db.get<UserRow>(
      "SELECT id, kind, browser_id, google_sub, email, display_name FROM users WHERE id = ?",
      [id],
    );
    return row ? toUser(row) : undefined;
  }

  async findByBrowserId(browserId: string): Promise<StoredUser | undefined> {
    const row = await this.db.get<UserRow>(
      "SELECT id, kind, browser_id, google_sub, email, display_name FROM users WHERE browser_id = ?",
      [browserId],
    );
    return row ? toUser(row) : undefined;
  }

  async findByGoogleSub(googleSub: string): Promise<StoredUser | undefined> {
    const row = await this.db.get<UserRow>(
      "SELECT id, kind, browser_id, google_sub, email, display_name FROM users WHERE google_sub = ?",
      [googleSub],
    );
    return row ? toUser(row) : undefined;
  }

  async save(user: StoredUser): Promise<void> {
    await this.db.run(
      `INSERT INTO users (id, kind, browser_id, google_sub, email, display_name, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         kind = excluded.kind,
         browser_id = excluded.browser_id,
         google_sub = excluded.google_sub,
         email = excluded.email,
         display_name = excluded.display_name`,
      [
        user.id,
        user.kind,
        user.browserId ?? null,
        user.googleSub ?? null,
        user.email ?? null,
        user.displayName ?? null,
        new Date().toISOString(),
      ],
    );
  }

  async clear(): Promise<void> {
    await this.db.run("DELETE FROM users");
  }
}

function toUser(row: UserRow): StoredUser {
  return {
    id: row.id,
    kind: row.kind,
    browserId: row.browser_id ?? undefined,
    googleSub: row.google_sub ?? undefined,
    email: row.email ?? undefined,
    displayName: row.display_name ?? undefined,
  };
}
