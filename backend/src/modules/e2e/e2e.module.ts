import { Module } from "@nestjs/common";
import { AuthGuardsModule } from "../auth/auth-guards.module";
import { TasksModule } from "../tasks/tasks.module";
import { E2eController } from "./e2e.controller";

@Module({
  imports: [TasksModule, AuthGuardsModule],
  controllers: [E2eController],
})
export class E2eModule {}
