import { apiFetch } from '@/shared/lib/api-client';
import type { AuthSession, CapacityModel } from '@amakan/shared-types';
import type { OrderListItem } from '@/features/orders/api';

export interface CashSummary {
  totalDue: number;
  totalCollected: number;
  totalRemaining: number;
}

export interface MonthDaySummary {
  date: string;
  orderCount: number;
  totalHours: number | null;
  isBlocked: boolean;
  isOverCapacity: boolean;
  cashSummary: CashSummary;
}

export interface MonthScheduleResponse {
  capacityModel: CapacityModel;
  dailyCapacity: number | null;
  dailyCapacityHours: number | null;
  days: MonthDaySummary[];
}

export interface DayScheduleResponse {
  orders: OrderListItem[];
  cashSummary: CashSummary;
}

export interface UpdateCapacityPayload {
  capacityModel: CapacityModel;
  dailyCapacity?: number;
  dailyCapacityHours?: number;
}

export function getMonthSchedule(token: string, year: number, month: number) {
  return apiFetch<MonthScheduleResponse>(`/schedule/month?year=${year}&month=${month}`, { token });
}

export function getDaySchedule(token: string, date: string) {
  return apiFetch<DayScheduleResponse>(`/schedule/day?date=${date}`, { token });
}

export function createBlockedDate(token: string, date: string, reason?: string) {
  return apiFetch<{ id: string; date: string; reason: string | null }>('/schedule/blocked-dates', {
    method: 'POST',
    token,
    body: { date, reason },
  });
}

export function removeBlockedDate(token: string, date: string) {
  return apiFetch<null>(`/schedule/blocked-dates/${date}`, { method: 'DELETE', token });
}

export function updateCapacitySettings(token: string, payload: UpdateCapacityPayload) {
  return apiFetch<AuthSession>('/workspaces/capacity', { method: 'PATCH', token, body: payload });
}
