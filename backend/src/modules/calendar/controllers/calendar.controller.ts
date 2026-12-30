import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { CurrentIdentity } from "../../auth/decorators/current-identity.decorator";
import { RequestIdentity } from "../../auth/domain/identity";
import { IdentityGuard } from "../../auth/guards/identity.guard";
import { CalendarQueryDto } from "../dto/calendar-query.dto";
import { CalendarResponseDto } from "../dto/calendar.dto";
import { CalendarService } from "../services/calendar.service";

@ApiTags("Calendar")
@Controller()
export class CalendarController {
  constructor(private readonly calendarService: CalendarService) {}

  @Get("calendar")
  @UseGuards(IdentityGuard)
  @ApiBearerAuth()
  @ApiHeader({ name: "X-Browser-Id", required: false })
  @ApiOperation({
    summary: "Get calendar history and upcoming tasks",
    description:
      "Returns practice status and optional check-ins for past and today, plus upcoming task previews. Future days do not create assignments.",
  })
  @ApiOkResponse({ type: CalendarResponseDto })
  @ApiBadRequestResponse({ description: "Invalid date range" })
  @ApiUnauthorizedResponse({ description: "Identity missing or invalid" })
  getCalendar(
    @CurrentIdentity() identity: RequestIdentity,
    @Query() query: CalendarQueryDto,
  ): Promise<CalendarResponseDto> {
    return this.calendarService.getCalendar(
      identity.userId,
      query.from,
      query.to,
    );
  }
}
