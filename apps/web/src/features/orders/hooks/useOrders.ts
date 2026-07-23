import { useQuery } from '@tanstack/react-query';
import type { Category, OrderStage } from '@amakan/shared-types';
import { getOrder, listOrders } from '../api';
import { useSessionStore } from '@/features/auth/store';

export function useOrders(filters: { stage?: OrderStage; category?: Category } = {}) {
  const accessToken = useSessionStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['orders', filters],
    queryFn: () => listOrders(accessToken ?? '', filters),
    enabled: Boolean(accessToken),
  });
}

export function useOrder(orderId: string | undefined) {
  const accessToken = useSessionStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['orders', orderId],
    queryFn: () => getOrder(accessToken ?? '', orderId as string),
    enabled: Boolean(accessToken) && Boolean(orderId),
  });
}
