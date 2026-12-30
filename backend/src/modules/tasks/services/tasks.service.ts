import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  isIsoDate,
  timingForDate,
  todayIsoDate,
} from "../domain/iso-date";
import { AssignmentStatus } from "../domain/task.enums";
import { pickTaskForDate } from "../domain/task-picker";
import {
  CompleteAssignmentInput,
  CompleteAssignmentResult,
  DailyAssignment,
  DayDetailResult,
  HappinessTask,
  MoodScore,
  SaveMoodResult,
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

  async getToday(userId: string): Promise<TodayResult> {
    const { date, assignment, task } = await this.ensureTodayAssignment(userId);

    return {
      date,
      assignment,
      task,
      streak: await this.assignmentRepository.getStreak(userId),
    };
  }

  async completeToday(
    userId: string,
    input: CompleteAssignmentInput,
  ): Promise<CompleteAssignmentResult> {
    const date = todayIsoDate();
    const assignment = await this.assignmentRepository.findByDate(userId, date);

    if (!assignment) {
      throw new NotFoundException(
        "No assignment for today. Call GET /today first.",
      );
    }

    if (assignment.status === AssignmentStatus.Completed) {
      return {
        assignment,
        streak: await this.assignmentRepository.getStreak(userId),
      };
    }

    const updated: DailyAssignment = {
      ...assignment,
      status: AssignmentStatus.Completed,
      completedAt: new Date().toISOString(),
      reflectionNote: input.reflectionNote?.trim() || undefined,
      mood: input.mood ?? assignment.mood,
    };

    await this.assignmentRepository.save(userId, updated);

    return {
      assignment: updated,
      streak: await this.assignmentRepository.getStreak(userId),
    };
  }

  async saveTodayMood(userId: string, mood: number): Promise<SaveMoodResult> {
    const score = this.requireMoodScore(mood);
    const { date, assignment } = await this.ensureTodayAssignment(userId);

    const updated: DailyAssignment = {
      ...assignment,
      mood: score,
    };

    await this.assignmentRepository.save(userId, updated);

    return {
      date,
      assignment: updated,
      streak: await this.assignmentRepository.getStreak(userId),
    };
  }

  async getDay(userId: string, date: string): Promise<DayDetailResult> {
    if (!isIsoDate(date)) {
      throw new BadRequestException("Date must be YYYY-MM-DD.");
    }

    const today = todayIsoDate();
    const timing = timingForDate(date, today);
    const catalog = this.taskCatalogRepository.findAll();
    const stored = await this.assignmentRepository.findByDate(userId, date);
    const task = this.resolveTask(date, catalog, stored);

    if (timing === "future") {
      return {
        date,
        timing,
        task,
        assignment: null,
      };
    }

    return {
      date,
      timing,
      task,
      assignment: stored ?? null,
    };
  }

  async ensureTodayAssignment(userId: string): Promise<{
    date: string;
    assignment: DailyAssignment;
    task: HappinessTask;
  }> {
    const date = todayIsoDate();
    const catalog = this.taskCatalogRepository.findAll();
    const task = pickTaskForDate(date, catalog);
    const existing = await this.assignmentRepository.findByDate(userId, date);

    const assignment: DailyAssignment =
      existing ??
      ({
        id: `assign-${date}`,
        taskId: task.id,
        date,
        status: AssignmentStatus.Assigned,
      } satisfies DailyAssignment);

    if (!existing) {
      await this.assignmentRepository.save(userId, assignment);
    }

    return { date, assignment, task };
  }

  resolveTask(
    date: string,
    catalog: HappinessTask[],
    stored?: DailyAssignment,
  ): HappinessTask {
    if (stored) {
      const matched = catalog.find((task) => task.id === stored.taskId);
      if (matched) {
        return matched;
      }
    }

    return pickTaskForDate(date, catalog);
  }

  private requireMoodScore(mood: number): MoodScore {
    if (mood === 1 || mood === 2 || mood === 3 || mood === 4 || mood === 5) {
      return mood;
    }

    throw new BadRequestException("Mood must be an integer from 1 to 5.");
  }
}
