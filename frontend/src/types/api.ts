/** Client-side API contract mirrors. Keep in sync with backend Nest DTOs/models. */

export type TaskCategory =
  | "gratitude"
  | "connection"
  | "movement"
  | "mindfulness"
  | "kindness"
  | "rest";

export type TaskDifficulty = "easy" | "medium";

export type MoodScore = 1 | 2 | 3 | 4 | 5;

export type DayTiming = "past" | "today" | "future";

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
  mood?: MoodScore;
}

export interface TodayResponse {
  date: string;
  assignment: DailyAssignment;
  task: HappinessTask;
  streak: number;
}

export interface CompleteAssignmentRequest {
  reflectionNote?: string;
  mood?: MoodScore;
}

export interface CompleteAssignmentResponse {
  assignment: DailyAssignment;
  streak: number;
}

export interface SaveMoodRequest {
  mood: MoodScore;
}

export interface SaveMoodResponse {
  date: string;
  assignment: DailyAssignment;
  streak: number;
}

export interface CalendarTaskSummary {
  id: string;
  title: string;
  category: TaskCategory;
}

export interface CalendarDay {
  date: string;
  timing: DayTiming;
  task: CalendarTaskSummary;
  status: AssignmentStatus | null;
  mood?: MoodScore;
  completedAt?: string;
}

export interface CalendarResponse {
  today: string;
  from: string;
  to: string;
  days: CalendarDay[];
}

export interface DayDetailResponse {
  date: string;
  timing: DayTiming;
  task: HappinessTask;
  assignment: DailyAssignment | null;
}

export interface GoogleLoginRequest {
  idToken: string;
  browserId?: string;
}

export interface GoogleUser {
  id: string;
  kind: "google";
  email?: string;
  displayName?: string;
}

export interface GoogleLoginResponse {
  sessionToken: string;
  user: GoogleUser;
}

export interface GuestMeResponse {
  kind: "guest";
  browserId: string;
}

export interface GoogleMeResponse {
  kind: "google";
  user: GoogleUser;
}

export type AuthMeResponse = GuestMeResponse | GoogleMeResponse;

export interface LogoutResponse {
  ok: true;
}
