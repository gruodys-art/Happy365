import { DailyAssignment } from "../domain/task.types";

export interface AssignmentRepository {
  findByDate(date: string): DailyAssignment | undefined;
  save(assignment: DailyAssignment): void;
  getStreak(): number;
  incrementStreak(): number;
}
