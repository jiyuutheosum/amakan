import { Body, Controller, Delete, Get, HttpCode, Param, Post, Query, UseGuards } from '@nestjs/common';
import type { AuthTokenPayload } from '@amakan/shared-types';
import { ScheduleService } from './schedule.service';
import { MonthQueryDto } from './dto/month-query.dto';
import { DayQueryDto } from './dto/day-query.dto';
import { CreateBlockedDateDto } from './dto/create-blocked-date.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WorkspaceGuard } from '../../common/guards/workspace.guard';

@Controller('schedule')
@UseGuards(WorkspaceGuard)
export class ScheduleController {
  constructor(private readonly schedule: ScheduleService) {}

  @Get('month')
  getMonth(@CurrentUser() payload: AuthTokenPayload, @Query() query: MonthQueryDto) {
    return this.schedule.getMonth(payload.workspaceId as string, query);
  }

  @Get('day')
  getDay(@CurrentUser() payload: AuthTokenPayload, @Query() query: DayQueryDto) {
    return this.schedule.getDay(payload.workspaceId as string, query);
  }

  @Post('blocked-dates')
  createBlockedDate(@CurrentUser() payload: AuthTokenPayload, @Body() dto: CreateBlockedDateDto) {
    return this.schedule.createBlockedDate(payload.workspaceId as string, dto);
  }

  @Delete('blocked-dates/:date')
  @HttpCode(204)
  removeBlockedDate(@CurrentUser() payload: AuthTokenPayload, @Param('date') date: string) {
    return this.schedule.removeBlockedDate(payload.workspaceId as string, date);
  }
}
