import { StoredUser } from "../domain/identity";

export interface UserRepository {
  findById(id: string): Promise<StoredUser | undefined>;
  findByBrowserId(browserId: string): Promise<StoredUser | undefined>;
  findByGoogleSub(googleSub: string): Promise<StoredUser | undefined>;
  save(user: StoredUser): Promise<void>;
  clear(): Promise<void>;
}
