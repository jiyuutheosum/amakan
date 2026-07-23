import { NudgesSchedulerService } from './nudges-scheduler.service';
import { NUDGES_SCAN_JOB } from './nudges.processor';

describe('NudgesSchedulerService', () => {
  it('schedules the repeatable scan job with a stable jobId', async () => {
    const queue = { add: jest.fn() };
    const service = new NudgesSchedulerService(queue as any);

    await service.onModuleInit();

    expect(queue.add).toHaveBeenCalledWith(
      NUDGES_SCAN_JOB,
      {},
      expect.objectContaining({
        repeat: { every: 60 * 60 * 1000 },
        jobId: 'nudges-scan',
      }),
    );
  });
});
