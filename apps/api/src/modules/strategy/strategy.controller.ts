import { Controller, Get, UseGuards } from '@nestjs/common';
import type { AuthTokenPayload } from '@amakan/shared-types';
import { StrategyService } from './strategy.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WorkspaceGuard } from '../../common/guards/workspace.guard';

@Controller('strategy')
@UseGuards(WorkspaceGuard)
export class StrategyController {
  constructor(private readonly strategy: StrategyService) {}

  @Get()
  getModules(@CurrentUser() payload: AuthTokenPayload) {
    return this.strategy.getModulesForWorkspace(payload.workspaceId as string);
  }
}
