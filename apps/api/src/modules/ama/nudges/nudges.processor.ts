import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { NudgesService } from './nudges.service';

export const NUDGES_QUEUE = 'nudges';
export const NUDGES_SCAN_JOB = 'scan';

@Processor(NUDGES_QUEUE)
export class NudgesProcessor extends WorkerHost {
  constructor(private readonly nudges: NudgesService) {
    super();
  }

  async process(job: Job): Promise<void> {
    if (job.name === NUDGES_SCAN_JOB) {
      await this.nudges.scanAllWorkspaces();
    }
  }
}
