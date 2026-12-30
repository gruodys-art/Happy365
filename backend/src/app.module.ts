import { Module } from "@nestjs/common";
import { CalendarModule } from "./modules/calendar/calendar.module";
import { E2eModule } from "./modules/e2e/e2e.module";
import { HealthModule } from "./modules/health/health.module";
import { TasksModule } from "./modules/tasks/tasks.module";

@Module({
  imports: [
    HealthModule,
    TasksModule,
    CalendarModule,
    ...(process.env.HAPPY365_E2E === "1" ? [E2eModule] : []),
  ],
})
export class AppModule {}
