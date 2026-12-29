import {
  AssignmentStatus,
  TaskCategory,
  TaskDifficulty,
} from "./task.enums";

export type HappinessTask = {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  estimatedMinutes: number;
  difficulty: TaskDifficulty;
};

export type DailyAssignment = {
  id: string;
  taskId: string;
  date: string;
  status: AssignmentStatus;
  completedAt?: string;
  reflectionNote?: string;
  mood?: number;
};

export type TasksResult = {
  tasks: HappinessTask[];
};

export type TodayResult = {
  date: string;
  assignment: DailyAssignment;
  task: HappinessTask;
  streak: number;
};

export type CompleteAssignmentResult = {
  assignment: DailyAssignment;
  streak: number;
};

export type CompleteAssignmentInput = {
  reflectionNote?: string;
  mood?: number;
};
