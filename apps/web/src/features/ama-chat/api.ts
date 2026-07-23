import { apiFetch } from '@/shared/lib/api-client';
import type { NudgeStatus, NudgeType } from '@amakan/shared-types';

export interface NudgeRecord {
  id: string;
  type: NudgeType;
  status: NudgeStatus;
  message: string;
  orderId: string | null;
  date: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PushSubscriptionPayload {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export function listNudges(token: string) {
  return apiFetch<NudgeRecord[]>('/ama/nudges', { token });
}

export function updateNudgeStatus(token: string, nudgeId: string, status: NudgeStatus) {
  return apiFetch<NudgeRecord>(`/ama/nudges/${nudgeId}`, { method: 'PATCH', token, body: { status } });
}

export function subscribeToPush(token: string, subscription: PushSubscriptionPayload) {
  return apiFetch<null>('/ama/push/subscribe', { method: 'POST', token, body: subscription });
}

export function unsubscribeFromPush(token: string, endpoint: string) {
  return apiFetch<null>('/ama/push/unsubscribe', { method: 'POST', token, body: { endpoint } });
}
