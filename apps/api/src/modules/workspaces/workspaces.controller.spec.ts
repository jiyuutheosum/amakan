import { WorkspacesController } from './workspaces.controller';
import { WorkspacesService } from './workspaces.service';

describe('WorkspacesController', () => {
  let controller: WorkspacesController;
  let service: jest.Mocked<
    Pick<WorkspacesService, 'createWorkspace' | 'joinWorkspace' | 'regenerateInviteCode' | 'updateCapacitySettings'>
  >;

  beforeEach(() => {
    service = {
      createWorkspace: jest.fn(),
      joinWorkspace: jest.fn(),
      regenerateInviteCode: jest.fn(),
      updateCapacitySettings: jest.fn(),
    };
    controller = new WorkspacesController(service as unknown as WorkspacesService);
  });

  it('creates a workspace for the current user', async () => {
    const payload = { sub: 'user-1', sid: 's', workspaceId: null, role: null };
    const dto = { name: 'Ana Crafts', primaryCategory: 'CRAFTS_SOUVENIRS' as const, ownerName: 'Ana' };
    await controller.create(payload, dto);
    expect(service.createWorkspace).toHaveBeenCalledWith('user-1', dto);
  });

  it('joins a workspace for the current user', async () => {
    const payload = { sub: 'user-2', sid: 's', workspaceId: null, role: null };
    const dto = { inviteCode: 'ABCD1234', staffName: 'Ben' };
    await controller.join(payload, dto);
    expect(service.joinWorkspace).toHaveBeenCalledWith('user-2', dto);
  });

  it('regenerates the invite code using the token workspace/role', async () => {
    const payload = { sub: 'user-1', sid: 's', workspaceId: 'ws-1', role: 'OWNER' as const };
    await controller.regenerateInviteCode(payload);
    expect(service.regenerateInviteCode).toHaveBeenCalledWith('ws-1', 'OWNER');
  });

  it('updates capacity settings using the token workspace/role', async () => {
    const payload = { sub: 'user-1', sid: 's', workspaceId: 'ws-1', role: 'OWNER' as const };
    const dto = { capacityModel: 'FIXED' as const, dailyCapacity: 5 };
    await controller.updateCapacity(payload, dto);
    expect(service.updateCapacitySettings).toHaveBeenCalledWith('user-1', 'ws-1', 'OWNER', dto);
  });
});
