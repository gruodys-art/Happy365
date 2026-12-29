import { Body, Controller, Get, Post } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { CompleteAssignmentDto } from "../dto/complete-assignment.dto";
import {
  CompleteAssignmentResponseDto,
  TasksResponseDto,
  TodayResponseDto,
} from "../dto/task.dto";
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
    return this.tasksService.completeToday(dto);
  }
}
