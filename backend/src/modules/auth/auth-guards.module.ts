import { Module } from "@nestjs/common";
import { IdentityGuard, SessionGuard } from "./guards/identity.guard";
import { SqlSessionRepository } from "./repositories/sql-session.repository";
import { SqlUserRepository } from "./repositories/sql-user.repository";
import {
  SESSION_REPOSITORY,
  USER_REPOSITORY,
} from "./repositories/tokens";
import { IdentityService } from "./services/identity.service";

@Module({
  providers: [
    IdentityService,
    IdentityGuard,
    SessionGuard,
    {
      provide: USER_REPOSITORY,
      useClass: SqlUserRepository,
    },
    {
      provide: SESSION_REPOSITORY,
      useClass: SqlSessionRepository,
    },
  ],
  exports: [
    IdentityService,
    IdentityGuard,
    SessionGuard,
    USER_REPOSITORY,
    SESSION_REPOSITORY,
  ],
})
export class AuthGuardsModule {}
