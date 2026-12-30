import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  AssignmentStatus,
  TaskCategory,
  TaskDifficulty,
} from "../domain/task.enums";

export { AssignmentStatus, TaskCategory, TaskDifficulty };

export class HappinessTaskDto {
  @ApiProperty({ example: "gentle-rest" })
  id!: string;

  @ApiProperty({ example: "Protect ten minutes of rest" })
  title!: string;

  @ApiProperty()
  description!: string;

  @ApiProperty({ enum: TaskCategory })
  category!: TaskCategory;

  @ApiProperty({ example: 10, minimum: 1 })
  estimatedMinutes!: number;

  @ApiProperty({ enum: TaskDifficulty })
  difficulty!: TaskDifficulty;
}

export class DailyAssignmentDto {
  @ApiProperty({ example: "assign-2026-12-04" })
  id!: string;

  @ApiProperty({ example: "gentle-rest" })
  taskId!: string;

  @ApiProperty({ example: "2026-12-04", format: "date" })
  date!: string;

  @ApiProperty({ enum: AssignmentStatus })
  status!: AssignmentStatus;

  @ApiPropertyOptional({ format: "date-time" })
  completedAt?: string;

  @ApiPropertyOptional()
  reflectionNote?: string;

  @ApiPropertyOptional({
    minimum: 1,
    maximum: 5,
    description: "Optional check-in from 1 (sad) to 5 (happy)",
  })
  mood?: number;
}

export class TasksResponseDto {
  @ApiProperty({ type: [HappinessTaskDto] })
  tasks!: HappinessTaskDto[];
}

export class TodayResponseDto {
  @ApiProperty({ example: "2026-12-04", format: "date" })
  date!: string;

  @ApiProperty({ type: DailyAssignmentDto })
  assignment!: DailyAssignmentDto;

  @ApiProperty({ type: HappinessTaskDto })
  task!: HappinessTaskDto;

  @ApiProperty({ example: 0, minimum: 0 })
  streak!: number;
}

export class CompleteAssignmentResponseDto {
  @ApiProperty({ type: DailyAssignmentDto })
  assignment!: DailyAssignmentDto;

  @ApiProperty({ example: 1, minimum: 0 })
  streak!: number;
}

export class SaveMoodResponseDto {
  @ApiProperty({ example: "2026-12-04", format: "date" })
  date!: string;

  @ApiProperty({ type: DailyAssignmentDto })
  assignment!: DailyAssignmentDto;

  @ApiProperty({ example: 0, minimum: 0 })
  streak!: number;
}

export class DayDetailResponseDto {
  @ApiProperty({ example: "2026-12-04", format: "date" })
  date!: string;

  @ApiProperty({ enum: ["past", "today", "future"] })
  timing!: "past" | "today" | "future";

  @ApiProperty({ type: HappinessTaskDto })
  task!: HappinessTaskDto;

  @ApiPropertyOptional({ type: DailyAssignmentDto, nullable: true })
  assignment!: DailyAssignmentDto | null;
}
