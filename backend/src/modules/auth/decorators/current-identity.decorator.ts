import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { RequestIdentity } from "../domain/identity";
import { IdentityRequest } from "../guards/identity.guard";

export const CurrentIdentity = createParamDecorator(
  (_data: unknown, context: ExecutionContext): RequestIdentity => {
    const request = context.switchToHttp().getRequest<IdentityRequest>();
    if (!request.identity) {
      throw new Error("Identity was not resolved.");
    }
    return request.identity;
  },
);

export const CurrentSessionToken = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string => {
    const request = context.switchToHttp().getRequest<IdentityRequest>();
    if (!request.sessionToken) {
      throw new Error("Session token was not resolved.");
    }
    return request.sessionToken;
  },
);
