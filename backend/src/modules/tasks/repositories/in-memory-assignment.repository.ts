import { Injectable } from "@nestjs/common";
import { DailyAssignment } from "../domain/task.types";
import { AssignmentRepository } from "./assignment.repository";

@Injectable()
export class InMemoryAssignmentRepository implements AssignmentRepository {
  private readonly assignments = new Map<string, DailyAssignment>();
  private streak = 0;

  findByDate(date: string): DailyAssignment | undefined {
    return this.assignments.get(date);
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
}
