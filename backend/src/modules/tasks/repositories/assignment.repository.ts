import { DailyAssignment } from "../domain/task.types";

export interface AssignmentRepository {
  findByDate(date: string): DailyAssignment | undefined;
  findInRange(from: string, to: string): DailyAssignment[];
  save(assignment: DailyAssignment): void;
  getStreak(): number;
  incrementStreak(): number;
  clear(): void;
}
