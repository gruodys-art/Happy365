import { Module } from "@nestjs/common";
import { TasksModule } from "../tasks/tasks.module";
import { E2eController } from "./e2e.controller";

@Module({
  imports: [TasksModule],
  controllers: [E2eController],
})
export class E2eModule {}
