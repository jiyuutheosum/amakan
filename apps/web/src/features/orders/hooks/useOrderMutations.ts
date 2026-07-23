import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import type { OrderStage, ProductionStatus } from '@amakan/shared-types';
import {
  createOrder,
  deleteOrder,
  updateOrder,
  updatePayment,
  updateProductionStatus,
  updateStage,
  type CreateOrderPayload,
  type OrderDetail,
  type UpdateOrderPayload,
  type UpdatePaymentPayload,
} from '../api';
import { enqueueAction } from '../offline-queue';
import { useSessionStore } from '@/features/auth/store';

function useToken() {
  return useSessionStore((s) => s.accessToken) ?? '';
}

/** Patches the cached order detail locally so a queued (offline) change is visible immediately. */
function patchOrderDetailCache(queryClient: QueryClient, orderId: string, patch: Partial<OrderDetail>) {
  queryClient.setQueryData<OrderDetail | undefined>(['orders', orderId], (existing) =>
    existing ? { ...existing, ...patch } : existing,
  );
}

/**
 * Create/stage/production/payment are the "simple actions" the offline
 * queue covers (see offline-queue.ts). When offline, these enqueue instead
 * of calling the API and return null — callers treat null as "queued, will
 * sync later" rather than a real server response.
 */
export function useCreateOrder() {
  const token = useToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateOrderPayload) => {
      if (!navigator.onLine) {
        await enqueueAction({ type: 'CREATE_ORDER', payload });
        return null;
      }
      return createOrder(token, payload);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders'] }),
  });
}

export function useUpdateOrder(orderId: string) {
  const token = useToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateOrderPayload) => updateOrder(token, orderId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', orderId] });
    },
  });
}

export function useUpdateStage(orderId: string) {
  const token = useToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (stage: OrderStage) => {
      if (!navigator.onLine) {
        await enqueueAction({ type: 'UPDATE_STAGE', orderId, stage });
        return null;
      }
      return updateStage(token, orderId, stage);
    },
    onSuccess: (result, stage) => {
      if (result) {
        queryClient.invalidateQueries({ queryKey: ['orders'] });
        queryClient.invalidateQueries({ queryKey: ['orders', orderId] });
      } else {
        patchOrderDetailCache(queryClient, orderId, { stage });
      }
    },
  });
}

export function useUpdateProductionStatus(orderId: string) {
  const token = useToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (productionStatus: ProductionStatus) => {
      if (!navigator.onLine) {
        await enqueueAction({ type: 'UPDATE_PRODUCTION_STATUS', orderId, productionStatus });
        return null;
      }
      return updateProductionStatus(token, orderId, productionStatus);
    },
    onSuccess: (result, productionStatus) => {
      if (result) {
        queryClient.invalidateQueries({ queryKey: ['orders'] });
        queryClient.invalidateQueries({ queryKey: ['orders', orderId] });
      } else {
        patchOrderDetailCache(queryClient, orderId, { productionStatus });
      }
    },
  });
}

export function useUpdatePayment(orderId: string) {
  const token = useToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdatePaymentPayload) => {
      if (!navigator.onLine) {
        await enqueueAction({ type: 'UPDATE_PAYMENT', orderId, payload });
        return null;
      }
      return updatePayment(token, orderId, payload);
    },
    onSuccess: (result, payload) => {
      if (result) {
        queryClient.invalidateQueries({ queryKey: ['orders'] });
        queryClient.invalidateQueries({ queryKey: ['orders', orderId] });
      } else {
        patchOrderDetailCache(queryClient, orderId, {
          ...(payload.downPaymentPolicy !== undefined ? { downPaymentPolicy: payload.downPaymentPolicy } : {}),
          ...(payload.downPaymentAmount !== undefined ? { downPaymentAmount: String(payload.downPaymentAmount) } : {}),
          ...(payload.paymentStatus !== undefined ? { paymentStatus: payload.paymentStatus } : {}),
        });
      }
    },
  });
}

export function useDeleteOrder() {
  const token = useToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) => deleteOrder(token, orderId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders'] }),
  });
}
