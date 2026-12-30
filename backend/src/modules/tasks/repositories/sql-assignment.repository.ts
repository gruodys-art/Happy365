import { Inject, Injectable } from "@nestjs/common";
import { SQL_DATABASE, SqlDatabase } from "../../persistence/sql-database";
import { compareIsoDates } from "../domain/iso-date";
import { AssignmentStatus } from "../domain/task.enums";
import { DailyAssignment, MoodScore } from "../domain/task.types";
import { AssignmentRepository } from "./assignment.repository";

type AssignmentRow = {
  id: string;
  task_id: string;
  date: string;
  status: AssignmentStatus;
  completed_at: string | null;
  reflection_note: string | null;
  mood: number | null;
};

@Injectable()
export class SqlAssignmentRepository implements AssignmentRepository {
  constructor(@Inject(SQL_DATABASE) private readonly db: SqlDatabase) {}

  async findByDate(
    userId: string,
    date: string,
  ): Promise<DailyAssignment | undefined> {
    const row = await this.db.get<AssignmentRow>(
      `SELECT id, task_id, date, status, completed_at, reflection_note, mood
       FROM assignments WHERE user_id = ? AND date = ?`,
      [userId, date],
    );
    return row ? toAssignment(row) : undefined;
  }

  async findInRange(
    userId: string,
    from: string,
    to: string,
  ): Promise<DailyAssignment[]> {
    const rows = await this.db.all<AssignmentRow>(
      `SELECT id, task_id, date, status, completed_at, reflection_note, mood
       FROM assignments WHERE user_id = ?`,
      [userId],
    );

    return rows
      .map(toAssignment)
      .filter(
        (assignment) =>
          compareIsoDates(assignment.date, from) >= 0 &&
          compareIsoDates(assignment.date, to) <= 0,
      )
      .sort((left, right) => compareIsoDates(left.date, right.date));
  }

  async findAll(userId: string): Promise<DailyAssignment[]> {
    const rows = await this.db.all<AssignmentRow>(
      `SELECT id, task_id, date, status, completed_at, reflection_note, mood
       FROM assignments WHERE user_id = ?`,
      [userId],
    );
    return rows
      .map(toAssignment)
      .sort((left, right) => compareIsoDates(left.date, right.date));
  }

  async save(userId: string, assignment: DailyAssignment): Promise<void> {
    await this.db.run(
      `INSERT INTO assignments (
         user_id, date, id, task_id, status, completed_at, reflection_note, mood
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, date) DO UPDATE SET
         id = excluded.id,
         task_id = excluded.task_id,
         status = excluded.status,
         completed_at = excluded.completed_at,
         reflection_note = excluded.reflection_note,
         mood = excluded.mood`,
      [
        userId,
        assignment.date,
        assignment.id,
        assignment.taskId,
        assignment.status,
        assignment.completedAt ?? null,
        assignment.reflectionNote ?? null,
        assignment.mood ?? null,
      ],
    );
  }

  async getStreak(userId: string): Promise<number> {
    const row = await this.db.get<{ count: number }>(
      `SELECT COUNT(*) as count FROM assignments
       WHERE user_id = ? AND status = ?`,
      [userId, AssignmentStatus.Completed],
    );
    return Number(row?.count ?? 0);
  }

  async clear(): Promise<void> {
    await this.db.run("DELETE FROM assignments");
  }
}

function toAssignment(row: AssignmentRow): DailyAssignment {
  const assignment: DailyAssignment = {
    id: row.id,
    taskId: row.task_id,
    date: row.date,
    status: row.status,
  };

  if (row.completed_at) {
    assignment.completedAt = row.completed_at;
  }
  if (row.reflection_note) {
    assignment.reflectionNote = row.reflection_note;
  }
  if (row.mood === 1 || row.mood === 2 || row.mood === 3 || row.mood === 4 || row.mood === 5) {
    assignment.mood = row.mood as MoodScore;
  }

  return assignment;
}
