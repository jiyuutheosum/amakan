import { StrategyController } from './strategy.controller';
import { StrategyService } from './strategy.service';

describe('StrategyController', () => {
  it('returns modules for the current workspace', async () => {
    const strategy = { getModulesForWorkspace: jest.fn().mockResolvedValue([{ id: 'm1' }]) };
    const controller = new StrategyController(strategy as unknown as StrategyService);
    const payload = { sub: 'user-1', sid: 's', workspaceId: 'ws-1', role: 'OWNER' as const };

    const result = await controller.getModules(payload);

    expect(strategy.getModulesForWorkspace).toHaveBeenCalledWith('ws-1');
    expect(result).toEqual([{ id: 'm1' }]);
  });
});
