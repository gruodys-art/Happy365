import {
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from "@nestjs/common";
import { OAuth2Client } from "google-auth-library";
import {
  GoogleProfile,
  GoogleTokenVerifier,
} from "./google-token.verifier";

const E2E_TOKEN_PATTERN = /^e2e-google:([^:]+):(.+)$/;

@Injectable()
export class GoogleIdTokenVerifier implements GoogleTokenVerifier {
  async verify(idToken: string): Promise<GoogleProfile> {
    const e2eProfile = this.readE2eProfile(idToken);
    if (e2eProfile) {
      return e2eProfile;
    }

    if (idToken.startsWith("e2e-google:")) {
      throw new UnauthorizedException("Invalid Google token.");
    }

    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (!clientId) {
      throw new ServiceUnavailableException(
        "Google sign-in is not configured.",
      );
    }

    try {
      const client = new OAuth2Client(clientId);
      const ticket = await client.verifyIdToken({
        idToken,
        audience: clientId,
      });
      const payload = ticket.getPayload();
      if (!payload?.sub) {
        throw new UnauthorizedException("Invalid Google token.");
      }

      return {
        sub: payload.sub,
        email: payload.email,
        displayName: payload.name,
      };
    } catch (error) {
      if (
        error instanceof UnauthorizedException ||
        error instanceof ServiceUnavailableException
      ) {
        throw error;
      }
      throw new UnauthorizedException("Invalid Google token.");
    }
  }

  private readE2eProfile(idToken: string): GoogleProfile | undefined {
    if (process.env.HAPPY365_E2E !== "1") {
      return undefined;
    }

    const match = E2E_TOKEN_PATTERN.exec(idToken);
    if (!match) {
      return undefined;
    }

    return {
      sub: match[1],
      email: match[2],
      displayName: "E2E User",
    };
  }
}
