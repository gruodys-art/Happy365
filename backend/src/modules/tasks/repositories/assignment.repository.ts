import { DailyAssignment } from "../domain/task.types";

export interface AssignmentRepository {
  findByDate(
    userId: string,
    date: string,
  ): Promise<DailyAssignment | undefined>;
  findInRange(
    userId: string,
    from: string,
    to: string,
  ): Promise<DailyAssignment[]>;
  findAll(userId: string): Promise<DailyAssignment[]>;
  save(userId: string, assignment: DailyAssignment): Promise<void>;
  getStreak(userId: string): Promise<number>;
  clear(): Promise<void>;
}
