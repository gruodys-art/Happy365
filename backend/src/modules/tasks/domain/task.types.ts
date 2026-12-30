import {
  AssignmentStatus,
  TaskCategory,
  TaskDifficulty,
} from "./task.enums";
import { DayTiming } from "./iso-date";

export type MoodScore = 1 | 2 | 3 | 4 | 5;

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
  mood?: MoodScore;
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
  mood?: MoodScore;
};

export type SaveMoodResult = {
  date: string;
  assignment: DailyAssignment;
  streak: number;
};

export type CalendarTaskSummary = {
  id: string;
  title: string;
  category: TaskCategory;
};

export type CalendarDay = {
  date: string;
  timing: DayTiming;
  task: CalendarTaskSummary;
  status: AssignmentStatus | null;
  mood?: MoodScore;
  completedAt?: string;
};

export type CalendarResult = {
  today: string;
  from: string;
  to: string;
  days: CalendarDay[];
};

export type DayDetailResult = {
  date: string;
  timing: DayTiming;
  task: HappinessTask;
  assignment: DailyAssignment | null;
};
