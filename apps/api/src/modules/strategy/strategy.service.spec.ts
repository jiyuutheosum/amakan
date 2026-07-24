import { StrategyService } from './strategy.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('StrategyService', () => {
  let prisma: any;
  let service: StrategyService;

  beforeEach(() => {
    prisma = { workspace: { findUniqueOrThrow: jest.fn() } };
    service = new StrategyService(prisma as PrismaService);
  });

  it('returns modules scoped to the workspace primary category', async () => {
    prisma.workspace.findUniqueOrThrow.mockResolvedValue({ primaryCategory: 'FOOD_BAKED_GOODS' });

    const modules = await service.getModulesForWorkspace('ws-1');

    expect(modules.length).toBeGreaterThan(0);
    expect(modules.every((m) => m.category === 'FOOD_BAKED_GOODS' || m.category === null)).toBe(true);
    expect(modules.some((m) => m.category === 'CRAFTS_SOUVENIRS')).toBe(false);
  });
});
