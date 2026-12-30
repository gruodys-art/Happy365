export type StoredSession = {
  token: string;
  userId: string;
};

export interface SessionRepository {
  findByToken(token: string): Promise<StoredSession | undefined>;
  save(session: StoredSession): Promise<void>;
  deleteByToken(token: string): Promise<void>;
  clear(): Promise<void>;
}
