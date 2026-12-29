import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { todayIsoDate } from "../domain/iso-date";
import { AssignmentStatus } from "../domain/task.enums";
import { pickTaskForDate } from "../domain/task-picker";
import {
  CompleteAssignmentInput,
  CompleteAssignmentResult,
  DailyAssignment,
  TasksResult,
  TodayResult,
} from "../domain/task.types";
import { AssignmentRepository } from "../repositories/assignment.repository";
import { TaskCatalogRepository } from "../repositories/task-catalog.repository";
import {
  ASSIGNMENT_REPOSITORY,
  TASK_CATALOG_REPOSITORY,
} from "../repositories/tokens";

@Injectable()
export class TasksService {
  constructor(
    @Inject(TASK_CATALOG_REPOSITORY)
    private readonly taskCatalogRepository: TaskCatalogRepository,
    @Inject(ASSIGNMENT_REPOSITORY)
    private readonly assignmentRepository: AssignmentRepository,
  ) {}

  listTasks(): TasksResult {
    return { tasks: this.taskCatalogRepository.findAll() };
  }

  getToday(): TodayResult {
    const date = todayIsoDate();
    const catalog = this.taskCatalogRepository.findAll();
    const task = pickTaskForDate(date, catalog);
    const existing = this.assignmentRepository.findByDate(date);

    const assignment: DailyAssignment =
      existing ??
      ({
        id: `assign-${date}`,
        taskId: task.id,
        date,
        status: AssignmentStatus.Assigned,
      } satisfies DailyAssignment);

    if (!existing) {
      this.assignmentRepository.save(assignment);
    }

    return {
      date,
      assignment,
      task,
      streak: this.assignmentRepository.getStreak(),
    };
  }

  completeToday(input: CompleteAssignmentInput): CompleteAssignmentResult {
    const date = todayIsoDate();
    const assignment = this.assignmentRepository.findByDate(date);

    if (!assignment) {
      throw new NotFoundException(
        "No assignment for today. Call GET /today first.",
      );
    }

    if (assignment.status === AssignmentStatus.Completed) {
      return {
        assignment,
        streak: this.assignmentRepository.getStreak(),
      };
    }

    const updated: DailyAssignment = {
      ...assignment,
      status: AssignmentStatus.Completed,
      completedAt: new Date().toISOString(),
      reflectionNote: input.reflectionNote?.trim() || undefined,
      mood: input.mood,
    };

    this.assignmentRepository.save(updated);
    this.assignmentRepository.incrementStreak();

    return {
      assignment: updated,
      streak: this.assignmentRepository.getStreak(),
    };
  }
}
