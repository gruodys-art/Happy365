import { Inject, Injectable } from "@nestjs/common";
import { randomBytes, randomUUID } from "node:crypto";
import { AssignmentRepository } from "../../tasks/repositories/assignment.repository";
import { ASSIGNMENT_REPOSITORY } from "../../tasks/repositories/tokens";
import { RequestIdentity, StoredUser } from "../domain/identity";
import { SessionRepository } from "../repositories/session.repository";
import { UserRepository } from "../repositories/user.repository";
import {
  GOOGLE_TOKEN_VERIFIER,
  SESSION_REPOSITORY,
  USER_REPOSITORY,
} from "../repositories/tokens";
import { GoogleTokenVerifier } from "./google-token.verifier";
import { IdentityService } from "./identity.service";

export type GoogleLoginResult = {
  sessionToken: string;
  user: {
    id: string;
    kind: "google";
    email?: string;
    displayName?: string;
  };
};

@Injectable()
export class AuthService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(SESSION_REPOSITORY) private readonly sessions: SessionRepository,
    @Inject(ASSIGNMENT_REPOSITORY)
    private readonly assignments: AssignmentRepository,
    @Inject(GOOGLE_TOKEN_VERIFIER)
    private readonly googleTokens: GoogleTokenVerifier,
    private readonly identityService: IdentityService,
  ) {}

  async loginWithGoogle(
    idToken: string,
    browserId?: string,
  ): Promise<GoogleLoginResult> {
    const profile = await this.googleTokens.verify(idToken);
    const user = await this.ensureGoogleUser(profile);

    if (browserId) {
      await this.mergeGuestDays(browserId, user.id);
    }

    const sessionToken = randomBytes(32).toString("hex");
    await this.sessions.save({ token: sessionToken, userId: user.id });

    return {
      sessionToken,
      user: {
        id: user.id,
        kind: "google",
        email: user.email,
        displayName: user.displayName,
      },
    };
  }

  async logout(token: string): Promise<{ ok: true }> {
    await this.sessions.deleteByToken(token);
    return { ok: true };
  }

  me(identity: RequestIdentity) {
    if (identity.kind === "guest") {
      return {
        kind: "guest" as const,
        browserId: identity.browserId,
      };
    }

    return {
      kind: "google" as const,
      user: {
        id: identity.userId,
        kind: "google" as const,
        email: identity.email,
        displayName: identity.displayName,
      },
    };
  }

  private async ensureGoogleUser(profile: {
    sub: string;
    email?: string;
    displayName?: string;
  }): Promise<StoredUser> {
    const existing = await this.users.findByGoogleSub(profile.sub);
    if (existing) {
      const updated: StoredUser = {
        ...existing,
        email: profile.email ?? existing.email,
        displayName: profile.displayName ?? existing.displayName,
      };
      await this.users.save(updated);
      return updated;
    }

    const user: StoredUser = {
      id: `google-${randomUUID()}`,
      kind: "google",
      googleSub: profile.sub,
      email: profile.email,
      displayName: profile.displayName,
    };
    await this.users.save(user);
    return user;
  }

  private async mergeGuestDays(
    browserId: string,
    googleUserId: string,
  ): Promise<void> {
    const guest = await this.identityService.ensureGuest(browserId);
    const guestAssignments = await this.assignments.findAll(guest.id);

    for (const assignment of guestAssignments) {
      const existing = await this.assignments.findByDate(
        googleUserId,
        assignment.date,
      );
      if (!existing) {
        await this.assignments.save(googleUserId, assignment);
      }
    }
  }
}
