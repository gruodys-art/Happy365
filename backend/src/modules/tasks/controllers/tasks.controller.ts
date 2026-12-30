import { Body, Controller, Get, Param, Post, Put } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { CompleteAssignmentDto } from "../dto/complete-assignment.dto";
import { SaveMoodDto } from "../dto/save-mood.dto";
import {
  CompleteAssignmentResponseDto,
  DayDetailResponseDto,
  SaveMoodResponseDto,
  TasksResponseDto,
  TodayResponseDto,
} from "../dto/task.dto";
import { MoodScore } from "../domain/task.types";
import { TasksService } from "../services/tasks.service";

@ApiTags("Tasks")
@Controller()
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get("tasks")
  @ApiOperation({
    summary: "List happiness tasks",
    description: "Returns the full task catalog used for daily assignments.",
  })
  @ApiOkResponse({ type: TasksResponseDto })
  listTasks(): TasksResponseDto {
    return this.tasksService.listTasks();
  }

  @Get("today")
  @ApiOperation({
    summary: "Get today’s assignment",
    description:
      "Returns today’s happiness task and assignment. Creates an assignment if one does not exist yet.",
  })
  @ApiOkResponse({ type: TodayResponseDto })
  getToday(): TodayResponseDto {
    return this.tasksService.getToday();
  }

  @Post("today/complete")
  @ApiOperation({
    summary: "Complete today’s assignment",
    description:
      "Marks today’s assignment as completed. Optionally stores a short reflection and mood score. Call GET /today first.",
  })
  @ApiOkResponse({ type: CompleteAssignmentResponseDto })
  @ApiBadRequestResponse({ description: "Invalid request body" })
  @ApiNotFoundResponse({ description: "No assignment for today" })
  completeToday(
    @Body() dto: CompleteAssignmentDto = {},
  ): CompleteAssignmentResponseDto {
    return this.tasksService.completeToday({
      reflectionNote: dto.reflectionNote,
      mood: dto.mood as MoodScore | undefined,
    });
  }

  @Put("today/mood")
  @ApiOperation({
    summary: "Save today’s check-in",
    description:
      "Saves or updates today’s optional mood from 1 (sad) to 5 (happy). Does not complete the task or change the streak.",
  })
  @ApiOkResponse({ type: SaveMoodResponseDto })
  @ApiBadRequestResponse({ description: "Invalid mood value" })
  saveTodayMood(@Body() dto: SaveMoodDto): SaveMoodResponseDto {
    return this.tasksService.saveTodayMood(dto.mood);
  }

  @Get("days/:date")
  @ApiOperation({
    summary: "Get one calendar day",
    description:
      "Returns the task and any stored assignment for a date. Future days preview the task without creating an assignment.",
  })
  @ApiOkResponse({ type: DayDetailResponseDto })
  @ApiBadRequestResponse({ description: "Invalid date" })
  getDay(@Param("date") date: string): DayDetailResponseDto {
    return this.tasksService.getDay(date);
  }
}
