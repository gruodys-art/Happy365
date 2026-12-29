import { HappinessTask } from "../domain/task.types";

export interface TaskCatalogRepository {
  findAll(): HappinessTask[];
}
