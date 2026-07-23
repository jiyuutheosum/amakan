import { beforeEach, describe, expect, it, vi } from 'vitest';
import { enqueueAction, getPendingActions, offlineDb, syncPendingActions } from './offline-queue';
import * as api from './api';

vi.mock('./api');

describe('offline-queue', () => {
  beforeEach(async () => {
    vi.resetAllMocks();
    await offlineDb.pendingActions.clear();
  });

  describe('enqueueAction', () => {
    it('stores the action as pending with a timestamp', async () => {
      await enqueueAction({ type: 'UPDATE_STAGE', orderId: 'order-1', stage: 'NEGOTIATING' });
      const actions = await getPendingActions();
      expect(actions).toHaveLength(1);
      expect(actions[0]).toMatchObject({ type: 'UPDATE_STAGE', orderId: 'order-1', status: 'pending' });
      expect(typeof actions[0]?.createdAt).toBe('string');
    });
  });

  describe('getPendingActions', () => {
    it('returns actions oldest first', async () => {
      await enqueueAction({ type: 'UPDATE_STAGE', orderId: 'order-1', stage: 'NEGOTIATING' });
      await enqueueAction({ type: 'UPDATE_PRODUCTION_STATUS', orderId: 'order-1', productionStatus: 'IN_PROGRESS' });
      const actions = await getPendingActions();
      expect(actions.map((a) => a.type)).toEqual(['UPDATE_STAGE', 'UPDATE_PRODUCTION_STATUS']);
    });
  });

  describe('syncPendingActions', () => {
    const createPayload = {
      category: 'CRAFTS_SOUVENIRS' as const,
      customerName: 'Ben',
      customerPhone: '+639171234567',
      totalPrice: 500,
      categoryFields: {},
    };

    it('replays a CREATE_ORDER action and removes it on success', async () => {
      vi.mocked(api.createOrder).mockResolvedValue({} as any);
      await enqueueAction({ type: 'CREATE_ORDER', payload: createPayload });

      const result = await syncPendingActions('token-123');

      expect(api.createOrder).toHaveBeenCalledWith('token-123', createPayload);
      expect(result).toEqual({ succeeded: 1, remaining: 0 });
      expect(await getPendingActions()).toHaveLength(0);
    });

    it('dispatches each action type to its matching API call', async () => {
      vi.mocked(api.updateStage).mockResolvedValue({} as any);
      vi.mocked(api.updateProductionStatus).mockResolvedValue({} as any);
      vi.mocked(api.updatePayment).mockResolvedValue({} as any);

      await enqueueAction({ type: 'UPDATE_STAGE', orderId: 'order-1', stage: 'CONFIRMED' });
      await enqueueAction({ type: 'UPDATE_PRODUCTION_STATUS', orderId: 'order-1', productionStatus: 'COMPLETED' });
      await enqueueAction({ type: 'UPDATE_PAYMENT', orderId: 'order-1', payload: { paymentStatus: 'FULLY_PAID' } });

      const result = await syncPendingActions('token-123');

      expect(api.updateStage).toHaveBeenCalledWith('token-123', 'order-1', 'CONFIRMED');
      expect(api.updateProductionStatus).toHaveBeenCalledWith('token-123', 'order-1', 'COMPLETED');
      expect(api.updatePayment).toHaveBeenCalledWith('token-123', 'order-1', { paymentStatus: 'FULLY_PAID' });
      expect(result).toEqual({ succeeded: 3, remaining: 0 });
    });

    it('stops at the first failure, marks it failed, and leaves the rest queued', async () => {
      vi.mocked(api.updateStage).mockRejectedValue(new Error('network down'));
      vi.mocked(api.updateProductionStatus).mockResolvedValue({} as any);

      await enqueueAction({ type: 'UPDATE_STAGE', orderId: 'order-1', stage: 'CONFIRMED' });
      await enqueueAction({ type: 'UPDATE_PRODUCTION_STATUS', orderId: 'order-1', productionStatus: 'COMPLETED' });

      const result = await syncPendingActions('token-123');

      expect(result).toEqual({ succeeded: 0, remaining: 2 });
      expect(api.updateProductionStatus).not.toHaveBeenCalled();
      const remaining = await getPendingActions();
      expect(remaining[0]).toMatchObject({ status: 'failed', lastError: 'network down' });
    });
  });
});
