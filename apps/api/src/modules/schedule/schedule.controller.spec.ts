import { ScheduleController } from './schedule.controller';
import { ScheduleService } from './schedule.service';

describe('ScheduleController', () => {
  let controller: ScheduleController;
  let service: jest.Mocked<Pick<ScheduleService, 'getMonth' | 'getDay' | 'createBlockedDate' | 'removeBlockedDate'>>;

  const payload = { sub: 'user-1', sid: 's', workspaceId: 'ws-1', role: 'OWNER' as const };

  beforeEach(() => {
    service = {
      getMonth: jest.fn(),
      getDay: jest.fn(),
      createBlockedDate: jest.fn(),
      removeBlockedDate: jest.fn(),
    };
    controller = new ScheduleController(service as unknown as ScheduleService);
  });

  it('fetches the month view scoped to the current workspace', async () => {
    await controller.getMonth(payload, { year: 2026, month: 7 });
    expect(service.getMonth).toHaveBeenCalledWith('ws-1', { year: 2026, month: 7 });
  });

  it('fetches the day view scoped to the current workspace', async () => {
    await controller.getDay(payload, { date: '2026-07-10' });
    expect(service.getDay).toHaveBeenCalledWith('ws-1', { date: '2026-07-10' });
  });

  it('creates a blocked date scoped to the current workspace', async () => {
    const dto = { date: '2026-07-10', reason: 'Fully booked' };
    await controller.createBlockedDate(payload, dto);
    expect(service.createBlockedDate).toHaveBeenCalledWith('ws-1', dto);
  });

  it('removes a blocked date scoped to the current workspace', async () => {
    await controller.removeBlockedDate(payload, '2026-07-10');
    expect(service.removeBlockedDate).toHaveBeenCalledWith('ws-1', '2026-07-10');
  });
});
