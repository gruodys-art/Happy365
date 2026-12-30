import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from "class-validator";

export class CompleteAssignmentDto {
  @ApiPropertyOptional({
    maxLength: 2000,
    description: "Optional short reflection after completing the task",
    example: "Felt calmer afterward",
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  reflectionNote?: string;

  @ApiPropertyOptional({
    minimum: 1,
    maximum: 5,
    description: "Optional check-in from 1 (sad) to 5 (happy)",
    example: 4,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  mood?: number;
}
