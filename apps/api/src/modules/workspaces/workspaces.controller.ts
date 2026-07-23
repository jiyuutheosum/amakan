import { Body, Controller, Patch, Post } from '@nestjs/common';
import type { AuthTokenPayload } from '@amakan/shared-types';
import { WorkspacesService } from './workspaces.service';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { JoinWorkspaceDto } from './dto/join-workspace.dto';
import { UpdateCapacityDto } from './dto/update-capacity.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('workspaces')
export class WorkspacesController {
  constructor(private readonly workspaces: WorkspacesService) {}

  @Post()
  create(@CurrentUser() payload: AuthTokenPayload, @Body() dto: CreateWorkspaceDto) {
    return this.workspaces.createWorkspace(payload.sub, dto);
  }

  @Post('join')
  join(@CurrentUser() payload: AuthTokenPayload, @Body() dto: JoinWorkspaceDto) {
    return this.workspaces.joinWorkspace(payload.sub, dto);
  }

  @Post('invite-code/regenerate')
  regenerateInviteCode(@CurrentUser() payload: AuthTokenPayload) {
    return this.workspaces.regenerateInviteCode(payload.workspaceId, payload.role);
  }

  @Patch('capacity')
  updateCapacity(@CurrentUser() payload: AuthTokenPayload, @Body() dto: UpdateCapacityDto) {
    return this.workspaces.updateCapacitySettings(payload.sub, payload.workspaceId, payload.role, dto);
  }
}
