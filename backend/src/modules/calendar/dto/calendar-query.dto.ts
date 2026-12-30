import { ApiProperty } from "@nestjs/swagger";
import { Matches } from "class-validator";

export class CalendarQueryDto {
  @ApiProperty({ example: "2026-12-01", format: "date" })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  from!: string;

  @ApiProperty({ example: "2026-12-31", format: "date" })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  to!: string;
}
