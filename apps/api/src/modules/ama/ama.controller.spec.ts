import { AmaController } from './ama.controller';
import { NudgesService } from './nudges/nudges.service';

describe('AmaController', () => {
  let controller: AmaController;
  let nudges: jest.Mocked<
    Pick<NudgesService, 'listNudges' | 'setStatus' | 'registerPushSubscription' | 'removePushSubscription'>
  >;

  const payload = { sub: 'user-1', sid: 's', workspaceId: 'ws-1', role: 'OWNER' as const };

  beforeEach(() => {
    nudges = {
      listNudges: jest.fn(),
      setStatus: jest.fn(),
      registerPushSubscription: jest.fn(),
      removePushSubscription: jest.fn(),
    };
    controller = new AmaController(nudges as unknown as NudgesService);
  });

  it('lists nudges scoped to the current workspace', () => {
    controller.listNudges(payload);
    expect(nudges.listNudges).toHaveBeenCalledWith('ws-1');
  });

  it('updates a nudge status scoped to the current workspace', () => {
    controller.updateNudgeStatus(payload, 'nudge-1', { status: 'DISMISSED' });
    expect(nudges.setStatus).toHaveBeenCalledWith('ws-1', 'nudge-1', 'DISMISSED');
  });

  it('registers a push subscription for the current user/workspace', () => {
    const dto = { endpoint: 'https://push.example.com/a', p256dh: 'p', auth: 'a' };
    controller.subscribeToPush(payload, dto);
    expect(nudges.registerPushSubscription).toHaveBeenCalledWith('ws-1', 'user-1', dto);
  });

  it('removes a push subscription by endpoint', () => {
    controller.unsubscribeFromPush({ endpoint: 'https://push.example.com/a' });
    expect(nudges.removePushSubscription).toHaveBeenCalledWith('https://push.example.com/a');
  });
});
