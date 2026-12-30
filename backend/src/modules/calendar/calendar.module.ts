import { Module } from "@nestjs/common";
import { AuthGuardsModule } from "../auth/auth-guards.module";
import { TasksModule } from "../tasks/tasks.module";
import { CalendarController } from "./controllers/calendar.controller";
import { CalendarService } from "./services/calendar.service";

@Module({
  imports: [TasksModule, AuthGuardsModule],
  controllers: [CalendarController],
  providers: [CalendarService],
})
export class CalendarModule {}
