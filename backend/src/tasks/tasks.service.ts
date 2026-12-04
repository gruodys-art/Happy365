import { Injectable, NotFoundException } from "@nestjs/common";
import { CompleteAssignmentDto } from "./dto/complete-assignment.dto";
import {
  AssignmentStatus,
  CompleteAssignmentResponseDto,
  DailyAssignmentDto,
  HappinessTaskDto,
  TasksResponseDto,
  TodayResponseDto,
} from "./models/task.models";
import { TASK_CATALOG } from "./tasks.catalog";

@Injectable()
export class TasksService {
  private readonly assignments = new Map<string, DailyAssignmentDto>();
  private streak = 0;

  listTasks(): TasksResponseDto {
    return { tasks: TASK_CATALOG };
  }

  getToday(): TodayResponseDto {
    const date = this.todayIsoDate();
    const task = this.pickTaskForDate(date);
    const existing = this.assignments.get(date);

    const assignment: DailyAssignmentDto =
      existing ??
      ({
        id: `assign-${date}`,
        taskId: task.id,
        date,
        status: AssignmentStatus.Assigned,
      } satisfies DailyAssignmentDto);

    if (!existing) {
      this.assignments.set(date, assignment);
    }

    return {
      date,
      assignment,
      task,
      streak: this.streak,
    };
  }

  completeToday(dto: CompleteAssignmentDto): CompleteAssignmentResponseDto {
    const date = this.todayIsoDate();
    const assignment = this.assignments.get(date);

    if (!assignment) {
      throw new NotFoundException(
        "No assignment for today. Call GET /today first.",
      );
    }

    if (assignment.status === AssignmentStatus.Completed) {
      return {
        assignment,
        streak: this.streak,
      };
    }

    const updated: DailyAssignmentDto = {
      ...assignment,
      status: AssignmentStatus.Completed,
      completedAt: new Date().toISOString(),
      reflectionNote: dto.reflectionNote?.trim() || undefined,
      mood: dto.mood,
    };

    this.assignments.set(date, updated);
    this.streak += 1;

    return {
      assignment: updated,
      streak: this.streak,
    };
  }

  private todayIsoDate(now = new Date()): string {
    return now.toISOString().slice(0, 10);
  }

  private pickTaskForDate(date: string): HappinessTaskDto {
    const index =
      Math.abs([...date].reduce((acc, char) => acc + char.charCodeAt(0), 0)) %
      TASK_CATALOG.length;
    return TASK_CATALOG[index]!;
  }
}
