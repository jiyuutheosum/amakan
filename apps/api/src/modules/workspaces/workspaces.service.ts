import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import type { AuthSession } from '@amakan/shared-types';
import { TRIAL_DAYS } from '@amakan/shared-types';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthService } from '../auth/auth.service';
import { BillingService } from '../billing/billing.service';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { JoinWorkspaceDto } from './dto/join-workspace.dto';
import { UpdateCapacityDto } from './dto/update-capacity.dto';

const INVITE_CODE_CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I
const INVITE_CODE_LENGTH = 8;
const INVITE_CODE_MAX_ATTEMPTS = 5;

function trialEndDate(): Date {
  return new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
}

function generateInviteCode(): string {
  let code = '';
  for (let i = 0; i < INVITE_CODE_LENGTH; i++) {
    code += INVITE_CODE_CHARSET[Math.floor(Math.random() * INVITE_CODE_CHARSET.length)];
  }
  return code;
}

function isUniqueConstraintViolation(error: unknown): boolean {
  return error instanceof PrismaClientKnownRequestError && (error as PrismaClientKnownRequestError).code === 'P2002';
}

@Injectable()
export class WorkspacesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly authService: AuthService,
    private readonly billing: BillingService,
  ) {}

  async createWorkspace(userId: string, dto: CreateWorkspaceDto): Promise<AuthSession> {
    await this.assertNoExistingMembership(userId);

    for (let attempt = 0; attempt < INVITE_CODE_MAX_ATTEMPTS; attempt++) {
      try {
        await this.prisma.$transaction([
          this.prisma.user.update({ where: { id: userId }, data: { name: dto.ownerName } }),
          this.prisma.workspace.create({
            data: {
              name: dto.name,
              primaryCategory: dto.primaryCategory,
              staffInviteCode: generateInviteCode(),
              trialEndsAt: trialEndDate(),
              members: { create: { userId, role: 'OWNER' } },
            },
          }),
        ]);
        return this.authService.issueSession(userId);
      } catch (error) {
        if (isUniqueConstraintViolation(error) && attempt < INVITE_CODE_MAX_ATTEMPTS - 1) {
          continue;
        }
        throw error;
      }
    }
    throw new ConflictException('Could not generate a unique invite code. Try again.');
  }

  async joinWorkspace(userId: string, dto: JoinWorkspaceDto): Promise<AuthSession> {
    await this.assertNoExistingMembership(userId);

    const workspace = await this.prisma.workspace.findUnique({
      where: { staffInviteCode: dto.inviteCode.toUpperCase() },
    });
    if (!workspace) {
      throw new NotFoundException('Invalid invite code.');
    }
    await this.billing.assertSeatAvailable(workspace.id);

    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: userId }, data: { name: dto.staffName } }),
      this.prisma.workspaceMember.create({
        data: { workspaceId: workspace.id, userId, role: 'STAFF' },
      }),
    ]);

    return this.authService.issueSession(userId);
  }

  async regenerateInviteCode(
    workspaceId: string | null,
    requestingRole: string | null,
  ): Promise<{ staffInviteCode: string }> {
    if (!workspaceId || requestingRole !== 'OWNER') {
      throw new ForbiddenException('Only the workspace owner can regenerate the invite code.');
    }

    for (let attempt = 0; attempt < INVITE_CODE_MAX_ATTEMPTS; attempt++) {
      try {
        const workspace = await this.prisma.workspace.update({
          where: { id: workspaceId },
          data: { staffInviteCode: generateInviteCode() },
        });
        return { staffInviteCode: workspace.staffInviteCode };
      } catch (error) {
        if (isUniqueConstraintViolation(error) && attempt < INVITE_CODE_MAX_ATTEMPTS - 1) {
          continue;
        }
        throw error;
      }
    }
    throw new ConflictException('Could not generate a unique invite code. Try again.');
  }

  async updateCapacitySettings(
    userId: string,
    workspaceId: string | null,
    requestingRole: string | null,
    dto: UpdateCapacityDto,
  ): Promise<AuthSession> {
    if (!workspaceId || requestingRole !== 'OWNER') {
      throw new ForbiddenException('Only the workspace owner can change capacity settings.');
    }
    if (dto.capacityModel === 'FIXED' && !dto.dailyCapacity) {
      throw new BadRequestException('Set a daily order capacity.');
    }
    if (dto.capacityModel === 'DURATION' && !dto.dailyCapacityHours) {
      throw new BadRequestException('Set daily capacity hours.');
    }

    await this.prisma.workspace.update({
      where: { id: workspaceId },
      data: {
        capacityModel: dto.capacityModel,
        dailyCapacity: dto.capacityModel === 'FIXED' ? dto.dailyCapacity : null,
        dailyCapacityHours: dto.capacityModel === 'DURATION' ? dto.dailyCapacityHours : null,
      },
    });

    return this.authService.issueSession(userId);
  }

  private async assertNoExistingMembership(userId: string): Promise<void> {
    const existing = await this.prisma.workspaceMember.findFirst({ where: { userId } });
    if (existing) {
      throw new ConflictException('You already belong to a workspace.');
    }
  }
}
