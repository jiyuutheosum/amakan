import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import type { AuthTokenPayload } from '@amakan/shared-types';
import { NudgesService } from './nudges/nudges.service';
import { UpdateNudgeStatusDto } from './dto/update-nudge-status.dto';
import { PushSubscriptionDto } from './dto/push-subscription.dto';
import { UnsubscribePushDto } from './dto/unsubscribe-push.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WorkspaceGuard } from '../../common/guards/workspace.guard';

@Controller('ama')
@UseGuards(WorkspaceGuard)
export class AmaController {
  constructor(private readonly nudges: NudgesService) {}

  @Get('nudges')
  listNudges(@CurrentUser() payload: AuthTokenPayload) {
    return this.nudges.listNudges(payload.workspaceId as string);
  }

  @Patch('nudges/:id')
  updateNudgeStatus(
    @CurrentUser() payload: AuthTokenPayload,
    @Param('id') id: string,
    @Body() dto: UpdateNudgeStatusDto,
  ) {
    return this.nudges.setStatus(payload.workspaceId as string, id, dto.status);
  }

  @Post('push/subscribe')
  subscribeToPush(@CurrentUser() payload: AuthTokenPayload, @Body() dto: PushSubscriptionDto) {
    return this.nudges.registerPushSubscription(payload.workspaceId as string, payload.sub, dto);
  }

  @Post('push/unsubscribe')
  unsubscribeFromPush(@Body() dto: UnsubscribePushDto) {
    return this.nudges.removePushSubscription(dto.endpoint);
  }
}
