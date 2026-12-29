import {
  TaskCategory,
  TaskDifficulty,
} from "../domain/task.enums";
import { HappinessTask } from "../domain/task.types";

export const TASK_CATALOG: HappinessTask[] = [
  {
    id: "gratitude-three",
    title: "Name three good things",
    description:
      "Write down three things that went okay today, even tiny ones. No need to force positivity.",
    category: TaskCategory.Gratitude,
    estimatedMinutes: 5,
    difficulty: TaskDifficulty.Easy,
  },
  {
    id: "kind-message",
    title: "Send one kind message",
    description:
      "Text or tell someone one appreciative sentence. Keep it genuine and short.",
    category: TaskCategory.Kindness,
    estimatedMinutes: 5,
    difficulty: TaskDifficulty.Easy,
  },
  {
    id: "mindful-breath",
    title: "Take ten slow breaths",
    description:
      "Sit comfortably and breathe slowly ten times. If your mind wanders, gently return.",
    category: TaskCategory.Mindfulness,
    estimatedMinutes: 3,
    difficulty: TaskDifficulty.Easy,
  },
  {
    id: "short-walk",
    title: "Step outside for five minutes",
    description:
      "Take a short walk or stand outside. Notice one sight, one sound, and one sensation.",
    category: TaskCategory.Movement,
    estimatedMinutes: 5,
    difficulty: TaskDifficulty.Easy,
  },
  {
    id: "check-in",
    title: "Check in with someone",
    description:
      "Ask a friend or family member how they are doing—and listen without fixing.",
    category: TaskCategory.Connection,
    estimatedMinutes: 10,
    difficulty: TaskDifficulty.Medium,
  },
  {
    id: "gentle-rest",
    title: "Protect ten minutes of rest",
    description:
      "Put your phone aside and rest quietly for ten minutes. Rest counts as progress.",
    category: TaskCategory.Rest,
    estimatedMinutes: 10,
    difficulty: TaskDifficulty.Easy,
  },
];
