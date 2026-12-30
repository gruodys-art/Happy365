import { Module } from "@nestjs/common";
import { AuthGuardsModule } from "../auth/auth-guards.module";
import { TasksController } from "./controllers/tasks.controller";
import { InMemoryTaskCatalogRepository } from "./repositories/in-memory-task-catalog.repository";
import { SqlAssignmentRepository } from "./repositories/sql-assignment.repository";
import {
  ASSIGNMENT_REPOSITORY,
  TASK_CATALOG_REPOSITORY,
} from "./repositories/tokens";
import { TasksService } from "./services/tasks.service";

@Module({
  imports: [AuthGuardsModule],
  controllers: [TasksController],
  providers: [
    TasksService,
    {
      provide: TASK_CATALOG_REPOSITORY,
      useClass: InMemoryTaskCatalogRepository,
    },
    {
      provide: ASSIGNMENT_REPOSITORY,
      useClass: SqlAssignmentRepository,
    },
  ],
  exports: [TasksService, TASK_CATALOG_REPOSITORY, ASSIGNMENT_REPOSITORY],
})
export class TasksModule {}
