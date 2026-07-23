import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useCreateOrder, useUpdateStage } from './useOrderMutations';
import { useSessionStore } from '@/features/auth/store';
import * as api from '../api';
import * as offlineQueue from '../offline-queue';
import type { OrderDetail } from '../api';

vi.mock('../api');
vi.mock('../offline-queue');

function setOnline(value: boolean) {
  Object.defineProperty(navigator, 'onLine', { value, configurable: true });
}

function wrapper(client: QueryClient) {
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

describe('useOrderMutations offline behavior', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    setOnline(true);
    useSessionStore.setState({ accessToken: 'token-123' });
  });

  describe('useCreateOrder', () => {
    const payload = {
      category: 'CRAFTS_SOUVENIRS' as const,
      customerName: 'Ben',
      customerPhone: '+639171234567',
      totalPrice: 500,
      categoryFields: {},
    };

    it('calls the API directly while online', async () => {
      vi.mocked(api.createOrder).mockResolvedValue({ id: 'order-1' } as any);
      const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
      const { result } = renderHook(() => useCreateOrder(), { wrapper: wrapper(client) });

      result.current.mutate(payload);
      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(api.createOrder).toHaveBeenCalledWith('token-123', payload);
      expect(offlineQueue.enqueueAction).not.toHaveBeenCalled();
      expect(result.current.data).toEqual({ id: 'order-1' });
    });

    it('enqueues instead of calling the API while offline', async () => {
      setOnline(false);
      vi.mocked(offlineQueue.enqueueAction).mockResolvedValue(1);
      const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
      const { result } = renderHook(() => useCreateOrder(), { wrapper: wrapper(client) });

      result.current.mutate(payload);
      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(offlineQueue.enqueueAction).toHaveBeenCalledWith({ type: 'CREATE_ORDER', payload });
      expect(api.createOrder).not.toHaveBeenCalled();
      expect(result.current.data).toBeNull();
    });
  });

  describe('useUpdateStage', () => {
    it('patches the cached order detail locally while offline', async () => {
      setOnline(false);
      vi.mocked(offlineQueue.enqueueAction).mockResolvedValue(1);
      const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
      client.setQueryData<OrderDetail>(['orders', 'order-1'], { stage: 'INQUIRY' } as OrderDetail);

      const { result } = renderHook(() => useUpdateStage('order-1'), { wrapper: wrapper(client) });
      result.current.mutate('NEGOTIATING');
      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(offlineQueue.enqueueAction).toHaveBeenCalledWith({
        type: 'UPDATE_STAGE',
        orderId: 'order-1',
        stage: 'NEGOTIATING',
      });
      expect(api.updateStage).not.toHaveBeenCalled();
      expect(client.getQueryData<OrderDetail>(['orders', 'order-1'])?.stage).toBe('NEGOTIATING');
    });
  });
});
