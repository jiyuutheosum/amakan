import { useMutation } from '@tanstack/react-query';
import type { PaymentType } from '@amakan/shared-types';
import { createPaymentLink } from '../api';
import { useSessionStore } from '@/features/auth/store';

export function useCreatePaymentLink(orderId: string) {
  const token = useSessionStore((s) => s.accessToken) ?? '';
  return useMutation({
    mutationFn: (type: PaymentType) => createPaymentLink(token, orderId, type),
  });
}
