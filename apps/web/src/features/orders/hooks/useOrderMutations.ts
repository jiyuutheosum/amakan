import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { OrderStage, ProductionStatus } from '@amakan/shared-types';
import {
  createOrder,
  deleteOrder,
  updateOrder,
  updatePayment,
  updateProductionStatus,
  updateStage,
  type CreateOrderPayload,
  type UpdateOrderPayload,
  type UpdatePaymentPayload,
} from '../api';
import { useSessionStore } from '@/features/auth/store';

function useToken() {
  return useSessionStore((s) => s.accessToken) ?? '';
}

export function useCreateOrder() {
  const token = useToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => createOrder(token, payload),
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
    mutationFn: (stage: OrderStage) => updateStage(token, orderId, stage),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', orderId] });
    },
  });
}

export function useUpdateProductionStatus(orderId: string) {
  const token = useToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (productionStatus: ProductionStatus) => updateProductionStatus(token, orderId, productionStatus),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', orderId] });
    },
  });
}

export function useUpdatePayment(orderId: string) {
  const token = useToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdatePaymentPayload) => updatePayment(token, orderId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', orderId] });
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
