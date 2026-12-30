import {
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { RequestIdentity, StoredUser } from "../domain/identity";
import { isUuid } from "../domain/uuid";
import { SessionRepository } from "../repositories/session.repository";
import { UserRepository } from "../repositories/user.repository";
import {
  SESSION_REPOSITORY,
  USER_REPOSITORY,
} from "../repositories/tokens";

@Injectable()
export class IdentityService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepository,
  ) {}

  async resolve(headers: {
    authorization?: string;
    browserId?: string;
  }): Promise<RequestIdentity> {
    const authorization = headers.authorization?.trim();
    if (authorization) {
      return this.resolveSession(authorization);
    }

    const browserId = headers.browserId?.trim();
    if (!browserId || !isUuid(browserId)) {
      throw new UnauthorizedException("Identity is missing or invalid.");
    }

    const user = await this.ensureGuest(browserId);
    return {
      kind: "guest",
      userId: user.id,
      browserId,
    };
  }

  async requireSession(authorization?: string): Promise<{
    identity: RequestIdentity;
    token: string;
  }> {
    if (!authorization?.trim()) {
      throw new UnauthorizedException("Identity is missing or invalid.");
    }

    const identity = await this.resolveSession(authorization);
    const token = readBearerToken(authorization);
    if (!token) {
      throw new UnauthorizedException("Identity is missing or invalid.");
    }

    return { identity, token };
  }

  async ensureGuest(browserId: string): Promise<StoredUser> {
    const existing = await this.users.findByBrowserId(browserId);
    if (existing) {
      return existing;
    }

    const user: StoredUser = {
      id: `guest-${randomUUID()}`,
      kind: "guest",
      browserId,
    };
    await this.users.save(user);
    return user;
  }

  private async resolveSession(
    authorization: string,
  ): Promise<RequestIdentity> {
    const token = readBearerToken(authorization);
    if (!token) {
      throw new UnauthorizedException("Identity is missing or invalid.");
    }

    const session = await this.sessions.findByToken(token);
    if (!session) {
      throw new UnauthorizedException("Identity is missing or invalid.");
    }

    const user = await this.users.findById(session.userId);
    if (!user || user.kind !== "google") {
      throw new UnauthorizedException("Identity is missing or invalid.");
    }

    return {
      kind: "google",
      userId: user.id,
      email: user.email,
      displayName: user.displayName,
    };
  }
}

export function readBearerToken(authorization: string): string | undefined {
  const match = /^Bearer\s+(.+)$/i.exec(authorization.trim());
  return match?.[1]?.trim() || undefined;
}
