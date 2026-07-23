import Dexie, { type Table } from 'dexie';
import type { OrderStage, ProductionStatus } from '@amakan/shared-types';
import { createOrder, updatePayment, updateProductionStatus, updateStage } from './api';
import type { CreateOrderPayload, UpdatePaymentPayload } from './api';

interface PendingActionBase {
  id?: number;
  createdAt: string;
  status: 'pending' | 'failed';
  lastError?: string;
}

export type PendingAction =
  | (PendingActionBase & { type: 'CREATE_ORDER'; payload: CreateOrderPayload })
  | (PendingActionBase & { type: 'UPDATE_STAGE'; orderId: string; stage: OrderStage })
  | (PendingActionBase & { type: 'UPDATE_PRODUCTION_STATUS'; orderId: string; productionStatus: ProductionStatus })
  | (PendingActionBase & { type: 'UPDATE_PAYMENT'; orderId: string; payload: UpdatePaymentPayload });

// Plain `Omit` doesn't distribute over unions — it'd collapse PendingAction
// to just the `type` field shared by every member. This does distribute.
type DistributiveOmit<T, K extends keyof T> = T extends unknown ? Omit<T, K> : never;

export type NewPendingAction = DistributiveOmit<PendingAction, 'id' | 'createdAt' | 'status' | 'lastError'>;

/**
 * Queue for the "simple actions" this phase covers: creating an order and
 * updating one of the three independent status tracks. Photo upload stays
 * online-only — it needs the file blob + presign round trip, out of scope
 * for a lightweight queue. No conflict resolution: actions replay in the
 * order they were queued, and a failure stops the run so later actions
 * (which may depend on an earlier one, e.g. updating an order that hasn't
 * been created yet) don't get replayed out of order.
 */
class OfflineDatabase extends Dexie {
  pendingActions!: Table<PendingAction, number>;

  constructor() {
    super('amakan-offline');
    this.version(1).stores({ pendingActions: '++id, status, createdAt' });
  }
}

export const offlineDb = new OfflineDatabase();

export function enqueueAction(action: NewPendingAction): Promise<number> {
  return offlineDb.pendingActions.add({
    ...action,
    createdAt: new Date().toISOString(),
    status: 'pending',
  } as PendingAction);
}

export function getPendingActions(): Promise<PendingAction[]> {
  return offlineDb.pendingActions.orderBy('createdAt').toArray();
}

async function replayAction(token: string, action: PendingAction): Promise<void> {
  switch (action.type) {
    case 'CREATE_ORDER':
      await createOrder(token, action.payload);
      return;
    case 'UPDATE_STAGE':
      await updateStage(token, action.orderId, action.stage);
      return;
    case 'UPDATE_PRODUCTION_STATUS':
      await updateProductionStatus(token, action.orderId, action.productionStatus);
      return;
    case 'UPDATE_PAYMENT':
      await updatePayment(token, action.orderId, action.payload);
      return;
  }
}

export interface SyncResult {
  succeeded: number;
  remaining: number;
}

export async function syncPendingActions(token: string): Promise<SyncResult> {
  const actions = await getPendingActions();
  let succeeded = 0;

  for (const action of actions) {
    try {
      await replayAction(token, action);
      await offlineDb.pendingActions.delete(action.id as number);
      succeeded++;
    } catch (error) {
      await offlineDb.pendingActions.update(action.id as number, {
        status: 'failed',
        lastError: error instanceof Error ? error.message : 'Sync failed.',
      });
      break;
    }
  }

  const remaining = await offlineDb.pendingActions.count();
  return { succeeded, remaining };
}
