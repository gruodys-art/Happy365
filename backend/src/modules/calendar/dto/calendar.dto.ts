import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { AssignmentStatus, TaskCategory } from "../../tasks/domain/task.enums";

export class CalendarTaskSummaryDto {
  @ApiProperty({ example: "gentle-rest" })
  id!: string;

  @ApiProperty({ example: "Protect ten minutes of rest" })
  title!: string;

  @ApiProperty({ enum: TaskCategory })
  category!: TaskCategory;
}

export class CalendarDayDto {
  @ApiProperty({ example: "2026-12-04", format: "date" })
  date!: string;

  @ApiProperty({ enum: ["past", "today", "future"] })
  timing!: "past" | "today" | "future";

  @ApiProperty({ type: CalendarTaskSummaryDto })
  task!: CalendarTaskSummaryDto;

  @ApiPropertyOptional({ enum: AssignmentStatus, nullable: true })
  status!: AssignmentStatus | null;

  @ApiPropertyOptional({
    minimum: 1,
    maximum: 5,
    description: "Optional check-in from 1 (sad) to 5 (happy)",
  })
  mood?: number;

  @ApiPropertyOptional({ format: "date-time" })
  completedAt?: string;
}

export class CalendarResponseDto {
  @ApiProperty({ example: "2026-12-29", format: "date" })
  today!: string;

  @ApiProperty({ example: "2026-12-01", format: "date" })
  from!: string;

  @ApiProperty({ example: "2026-12-31", format: "date" })
  to!: string;

  @ApiProperty({ type: [CalendarDayDto] })
  days!: CalendarDayDto[];
}
