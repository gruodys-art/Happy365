import { Injectable } from "@nestjs/common";
import { HappinessTask } from "../domain/task.types";
import { TASK_CATALOG } from "./task.catalog";
import { TaskCatalogRepository } from "./task-catalog.repository";

@Injectable()
export class InMemoryTaskCatalogRepository implements TaskCatalogRepository {
  findAll(): HappinessTask[] {
    return TASK_CATALOG;
  }
}
