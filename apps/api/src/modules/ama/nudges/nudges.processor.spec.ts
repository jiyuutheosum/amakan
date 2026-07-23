import { NudgesProcessor, NUDGES_SCAN_JOB } from './nudges.processor';
import { NudgesService } from './nudges.service';

describe('NudgesProcessor', () => {
  let nudges: jest.Mocked<Pick<NudgesService, 'scanAllWorkspaces'>>;
  let processor: NudgesProcessor;

  beforeEach(() => {
    nudges = { scanAllWorkspaces: jest.fn() };
    processor = new NudgesProcessor(nudges as unknown as NudgesService);
  });

  it('scans all workspaces for the scan job', async () => {
    await processor.process({ name: NUDGES_SCAN_JOB } as any);
    expect(nudges.scanAllWorkspaces).toHaveBeenCalled();
  });

  it('ignores unknown job names', async () => {
    await processor.process({ name: 'something-else' } as any);
    expect(nudges.scanAllWorkspaces).not.toHaveBeenCalled();
  });
});
