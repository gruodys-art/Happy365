import { Module } from "@nestjs/common";
import { CalendarModule } from "./modules/calendar/calendar.module";
import { HealthModule } from "./modules/health/health.module";
import { TasksModule } from "./modules/tasks/tasks.module";

@Module({
  imports: [HealthModule, TasksModule, CalendarModule],
})
export class AppModule {}
