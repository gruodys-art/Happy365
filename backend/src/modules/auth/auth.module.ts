import { Module } from "@nestjs/common";
import { TasksModule } from "../tasks/tasks.module";
import { AuthGuardsModule } from "./auth-guards.module";
import { AuthController } from "./controllers/auth.controller";
import {
  GOOGLE_TOKEN_VERIFIER,
} from "./repositories/tokens";
import { AuthService } from "./services/auth.service";
import { GoogleIdTokenVerifier } from "./services/google-id-token.verifier";

@Module({
  imports: [AuthGuardsModule, TasksModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    {
      provide: GOOGLE_TOKEN_VERIFIER,
      useClass: GoogleIdTokenVerifier,
    },
  ],
})
export class AuthModule {}
