import { Module } from "@nestjs/common";
import { TasksController } from "./controllers/tasks.controller";
import { InMemoryAssignmentRepository } from "./repositories/in-memory-assignment.repository";
import { InMemoryTaskCatalogRepository } from "./repositories/in-memory-task-catalog.repository";
import {
  ASSIGNMENT_REPOSITORY,
  TASK_CATALOG_REPOSITORY,
} from "./repositories/tokens";
import { TasksService } from "./services/tasks.service";

@Module({
  controllers: [TasksController],
  providers: [
    TasksService,
    {
      provide: TASK_CATALOG_REPOSITORY,
      useClass: InMemoryTaskCatalogRepository,
    },
    {
      provide: ASSIGNMENT_REPOSITORY,
      useClass: InMemoryAssignmentRepository,
    },
  ],
  exports: [TasksService, TASK_CATALOG_REPOSITORY, ASSIGNMENT_REPOSITORY],
})
export class TasksModule {}
