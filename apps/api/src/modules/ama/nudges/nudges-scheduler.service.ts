import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { NUDGES_QUEUE, NUDGES_SCAN_JOB } from './nudges.processor';

const SCAN_INTERVAL_MS = 60 * 60 * 1000; // hourly

/** Schedules the repeatable scan job once on bootstrap. BullMQ dedupes by jobId, so restarts don't stack up duplicate repeatables. */
@Injectable()
export class NudgesSchedulerService implements OnModuleInit {
  constructor(@InjectQueue(NUDGES_QUEUE) private readonly queue: Queue) {}

  async onModuleInit(): Promise<void> {
    await this.queue.add(
      NUDGES_SCAN_JOB,
      {},
      {
        repeat: { every: SCAN_INTERVAL_MS },
        jobId: 'nudges-scan',
        removeOnComplete: true,
        removeOnFail: 50,
      },
    );
  }
}
