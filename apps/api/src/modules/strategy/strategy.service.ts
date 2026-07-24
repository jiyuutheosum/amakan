import { Injectable } from '@nestjs/common';
import { getStrategyModulesForCategory, type Category, type StrategyModule } from '@amakan/shared-types';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class StrategyService {
  constructor(private readonly prisma: PrismaService) {}

  async getModulesForWorkspace(workspaceId: string): Promise<StrategyModule[]> {
    const workspace = await this.prisma.workspace.findUniqueOrThrow({
      where: { id: workspaceId },
      select: { primaryCategory: true },
    });
    return getStrategyModulesForCategory(workspace.primaryCategory as Category);
  }
}
