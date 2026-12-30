import { Body, Controller, Inject, Post } from "@nestjs/common";
import { AssignmentStatus } from "../tasks/domain/task.enums";
import { DailyAssignment, MoodScore } from "../tasks/domain/task.types";
import { AssignmentRepository } from "../tasks/repositories/assignment.repository";
import { ASSIGNMENT_REPOSITORY } from "../tasks/repositories/tokens";

type SeedAssignmentBody = {
  date: string;
  taskId: string;
  status?: AssignmentStatus;
  mood?: MoodScore;
  reflectionNote?: string;
  completedAt?: string;
};

@Controller("e2e")
export class E2eController {
  constructor(
    @Inject(ASSIGNMENT_REPOSITORY)
    private readonly assignments: AssignmentRepository,
  ) {}

  @Post("reset")
  reset(): { ok: true } {
    this.assignments.clear();
    return { ok: true };
  }

  @Post("assignments")
  seed(@Body() body: SeedAssignmentBody): DailyAssignment {
    const assignment: DailyAssignment = {
      id: `assign-${body.date}`,
      taskId: body.taskId,
      date: body.date,
      status: body.status ?? AssignmentStatus.Assigned,
      mood: body.mood,
      reflectionNote: body.reflectionNote,
      completedAt: body.completedAt,
    };
    this.assignments.save(assignment);
    return assignment;
  }
}
