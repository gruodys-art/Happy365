import { Module } from "@nestjs/common";
import { TasksModule } from "../tasks/tasks.module";
import { CalendarController } from "./controllers/calendar.controller";
import { CalendarService } from "./services/calendar.service";

@Module({
  imports: [TasksModule],
  controllers: [CalendarController],
  providers: [CalendarService],
})
export class CalendarModule {}
