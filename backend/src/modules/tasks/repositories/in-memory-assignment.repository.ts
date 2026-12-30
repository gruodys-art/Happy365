import { Injectable } from "@nestjs/common";
import { compareIsoDates } from "../domain/iso-date";
import { DailyAssignment } from "../domain/task.types";
import { AssignmentRepository } from "./assignment.repository";

@Injectable()
export class InMemoryAssignmentRepository implements AssignmentRepository {
  private readonly assignments = new Map<string, DailyAssignment>();
  private streak = 0;

  findByDate(date: string): DailyAssignment | undefined {
    return this.assignments.get(date);
  }

  findInRange(from: string, to: string): DailyAssignment[] {
    return [...this.assignments.values()]
      .filter(
        (assignment) =>
          compareIsoDates(assignment.date, from) >= 0 &&
          compareIsoDates(assignment.date, to) <= 0,
      )
      .sort((left, right) => compareIsoDates(left.date, right.date));
  }

  save(assignment: DailyAssignment): void {
    this.assignments.set(assignment.date, assignment);
  }

  getStreak(): number {
    return this.streak;
  }

  incrementStreak(): number {
    this.streak += 1;
    return this.streak;
  }

  clear(): void {
    this.assignments.clear();
    this.streak = 0;
  }
}
