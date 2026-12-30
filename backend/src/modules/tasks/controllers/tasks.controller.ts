import { Body, Controller, Get, Param, Post, Put, UseGuards } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiHeader,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { CurrentIdentity } from "../../auth/decorators/current-identity.decorator";
import { RequestIdentity } from "../../auth/domain/identity";
import { IdentityGuard } from "../../auth/guards/identity.guard";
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
  @UseGuards(IdentityGuard)
  @ApiBearerAuth()
  @ApiHeader({ name: "X-Browser-Id", required: false })
  @ApiOperation({
    summary: "Get today’s assignment",
    description:
      "Returns today’s happiness task and assignment. Creates an assignment if one does not exist yet.",
  })
  @ApiOkResponse({ type: TodayResponseDto })
  @ApiUnauthorizedResponse({ description: "Identity missing or invalid" })
  getToday(
    @CurrentIdentity() identity: RequestIdentity,
  ): Promise<TodayResponseDto> {
    return this.tasksService.getToday(identity.userId);
  }

  @Post("today/complete")
  @UseGuards(IdentityGuard)
  @ApiBearerAuth()
  @ApiHeader({ name: "X-Browser-Id", required: false })
  @ApiOperation({
    summary: "Complete today’s assignment",
    description:
      "Marks today’s assignment as completed. Optionally stores a short reflection and mood score. Call GET /today first.",
  })
  @ApiOkResponse({ type: CompleteAssignmentResponseDto })
  @ApiBadRequestResponse({ description: "Invalid request body" })
  @ApiUnauthorizedResponse({ description: "Identity missing or invalid" })
  @ApiNotFoundResponse({ description: "No assignment for today" })
  completeToday(
    @CurrentIdentity() identity: RequestIdentity,
    @Body() dto: CompleteAssignmentDto = {},
  ): Promise<CompleteAssignmentResponseDto> {
    return this.tasksService.completeToday(identity.userId, {
      reflectionNote: dto.reflectionNote,
      mood: dto.mood as MoodScore | undefined,
    });
  }

  @Put("today/mood")
  @UseGuards(IdentityGuard)
  @ApiBearerAuth()
  @ApiHeader({ name: "X-Browser-Id", required: false })
  @ApiOperation({
    summary: "Save today’s check-in",
    description:
      "Saves or updates today’s optional mood from 1 (sad) to 5 (happy). Does not complete the task or change the streak.",
  })
  @ApiOkResponse({ type: SaveMoodResponseDto })
  @ApiBadRequestResponse({ description: "Invalid mood value" })
  @ApiUnauthorizedResponse({ description: "Identity missing or invalid" })
  saveTodayMood(
    @CurrentIdentity() identity: RequestIdentity,
    @Body() dto: SaveMoodDto,
  ): Promise<SaveMoodResponseDto> {
    return this.tasksService.saveTodayMood(identity.userId, dto.mood);
  }

  @Get("days/:date")
  @UseGuards(IdentityGuard)
  @ApiBearerAuth()
  @ApiHeader({ name: "X-Browser-Id", required: false })
  @ApiOperation({
    summary: "Get one calendar day",
    description:
      "Returns the task and any stored assignment for a date. Future days preview the task without creating an assignment.",
  })
  @ApiOkResponse({ type: DayDetailResponseDto })
  @ApiBadRequestResponse({ description: "Invalid date" })
  @ApiUnauthorizedResponse({ description: "Identity missing or invalid" })
  getDay(
    @CurrentIdentity() identity: RequestIdentity,
    @Param("date") date: string,
  ): Promise<DayDetailResponseDto> {
    return this.tasksService.getDay(identity.userId, date);
  }
}
