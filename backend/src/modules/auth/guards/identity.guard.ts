import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from "@nestjs/common";
import { RequestIdentity } from "../domain/identity";
import { IdentityService } from "../services/identity.service";

export type IdentityRequest = {
  headers: Record<string, string | string[] | undefined>;
  identity?: RequestIdentity;
  sessionToken?: string;
};

@Injectable()
export class IdentityGuard implements CanActivate {
  constructor(private readonly identityService: IdentityService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<IdentityRequest>();
    request.identity = await this.identityService.resolve({
      authorization: headerValue(request.headers.authorization),
      browserId: headerValue(request.headers["x-browser-id"]),
    });
    return true;
  }
}

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly identityService: IdentityService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<IdentityRequest>();
    const resolved = await this.identityService.requireSession(
      headerValue(request.headers.authorization),
    );
    request.identity = resolved.identity;
    request.sessionToken = resolved.token;
    return true;
  }
}

function headerValue(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}
