/** Client-side API contract mirrors. Keep in sync with backend Nest DTOs/models. */

export type TaskCategory =
  | "gratitude"
  | "connection"
  | "movement"
  | "mindfulness"
  | "kindness"
  | "rest";

export type TaskDifficulty = "easy" | "medium";

export interface HappinessTask {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  estimatedMinutes: number;
  difficulty: TaskDifficulty;
}

export type AssignmentStatus = "assigned" | "completed" | "skipped";

export interface DailyAssignment {
  id: string;
  taskId: string;
  date: string;
  status: AssignmentStatus;
  completedAt?: string;
  reflectionNote?: string;
  mood?: number;
}

export interface TodayResponse {
  date: string;
  assignment: DailyAssignment;
  task: HappinessTask;
  streak: number;
}

export interface CompleteAssignmentRequest {
  reflectionNote?: string;
  mood?: number;
}

export interface CompleteAssignmentResponse {
  assignment: DailyAssignment;
  streak: number;
}
