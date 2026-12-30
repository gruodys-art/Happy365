import {
  BadRequestException,
  Inject,
  Injectable,
} from "@nestjs/common";
import { todayIsoDate } from "../../tasks/domain/iso-date";
import { CalendarResult } from "../../tasks/domain/task.types";
import { AssignmentRepository } from "../../tasks/repositories/assignment.repository";
import { TaskCatalogRepository } from "../../tasks/repositories/task-catalog.repository";
import {
  ASSIGNMENT_REPOSITORY,
  TASK_CATALOG_REPOSITORY,
} from "../../tasks/repositories/tokens";
import {
  assertCalendarRange,
  buildCalendarDays,
} from "../domain/calendar";

@Injectable()
export class CalendarService {
  constructor(
    @Inject(TASK_CATALOG_REPOSITORY)
    private readonly taskCatalogRepository: TaskCatalogRepository,
    @Inject(ASSIGNMENT_REPOSITORY)
    private readonly assignmentRepository: AssignmentRepository,
  ) {}

  async getCalendar(
    userId: string,
    from: string,
    to: string,
  ): Promise<CalendarResult> {
    try {
      assertCalendarRange(from, to);
    } catch (error) {
      throw new BadRequestException(this.rangeErrorMessage(error));
    }

    const today = todayIsoDate();
    const catalog = this.taskCatalogRepository.findAll();
    const assignments = await this.assignmentRepository.findInRange(
      userId,
      from,
      to,
    );

    return {
      today,
      from,
      to,
      days: buildCalendarDays(from, to, today, catalog, assignments),
    };
  }

  private rangeErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      if (error.message === "INVALID_DATE") {
        return "from and to must be valid YYYY-MM-DD dates.";
      }
      if (error.message === "INVALID_RANGE") {
        return "from must be on or before to.";
      }
      if (error.message === "RANGE_TOO_LONG") {
        return "Calendar range cannot exceed 42 days.";
      }
    }

    return "Invalid calendar range.";
  }
}
