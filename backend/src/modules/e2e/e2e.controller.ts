import { Body, Controller, Inject, Post, UseGuards } from "@nestjs/common";
import { CurrentIdentity } from "../auth/decorators/current-identity.decorator";
import { RequestIdentity } from "../auth/domain/identity";
import { IdentityGuard } from "../auth/guards/identity.guard";
import { SessionRepository } from "../auth/repositories/session.repository";
import { UserRepository } from "../auth/repositories/user.repository";
import {
  SESSION_REPOSITORY,
  USER_REPOSITORY,
} from "../auth/repositories/tokens";
import { SQL_DATABASE, SqlDatabase } from "../persistence/sql-database";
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
    @Inject(USER_REPOSITORY)
    private readonly users: UserRepository,
    @Inject(SESSION_REPOSITORY)
    private readonly sessions: SessionRepository,
    @Inject(SQL_DATABASE)
    private readonly database: SqlDatabase,
  ) {}

  @Post("reset")
  async reset(): Promise<{ ok: true }> {
    await this.assignments.clear();
    await this.sessions.clear();
    await this.users.clear();
    return { ok: true };
  }

  @Post("assignments")
  @UseGuards(IdentityGuard)
  async seed(
    @CurrentIdentity() identity: RequestIdentity,
    @Body() body: SeedAssignmentBody,
  ): Promise<DailyAssignment> {
    const assignment: DailyAssignment = {
      id: `assign-${body.date}`,
      taskId: body.taskId,
      date: body.date,
      status: body.status ?? AssignmentStatus.Assigned,
      mood: body.mood,
      reflectionNote: body.reflectionNote,
      completedAt: body.completedAt,
    };
    await this.assignments.save(identity.userId, assignment);
    return assignment;
  }

  @Post("reload-store")
  async reloadStore(): Promise<{ ok: true }> {
    await this.database.reload();
    return { ok: true };
  }
}
