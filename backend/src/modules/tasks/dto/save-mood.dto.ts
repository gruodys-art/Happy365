import { ApiProperty } from "@nestjs/swagger";
import { IsInt, Max, Min } from "class-validator";

export class SaveMoodDto {
  @ApiProperty({
    minimum: 1,
    maximum: 5,
    description: "Daily check-in from 1 (sad) to 5 (happy)",
    example: 4,
  })
  @IsInt()
  @Min(1)
  @Max(5)
  mood!: number;
}
