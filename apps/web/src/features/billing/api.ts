import { apiFetch } from '@/shared/lib/api-client';
import type { BillingSummary } from '@amakan/shared-types';

export function getBillingSummary(token: string) {
  return apiFetch<BillingSummary>('/billing', { token });
}
