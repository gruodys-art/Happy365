import { Controller, Get, Query } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { CalendarQueryDto } from "../dto/calendar-query.dto";
import { CalendarResponseDto } from "../dto/calendar.dto";
import { CalendarService } from "../services/calendar.service";

@ApiTags("Calendar")
@Controller()
export class CalendarController {
  constructor(private readonly calendarService: CalendarService) {}

  @Get("calendar")
  @ApiOperation({
    summary: "Get calendar history and upcoming tasks",
    description:
      "Returns practice status and optional check-ins for past and today, plus upcoming task previews. Future days do not create assignments.",
  })
  @ApiOkResponse({ type: CalendarResponseDto })
  @ApiBadRequestResponse({ description: "Invalid date range" })
  getCalendar(@Query() query: CalendarQueryDto): CalendarResponseDto {
    return this.calendarService.getCalendar(query.from, query.to);
  }
}
