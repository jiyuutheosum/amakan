import { apiFetch } from '@/shared/lib/api-client';
import type { AuthSession, AuthUser, AuthWorkspace } from '@amakan/shared-types';

export function requestOtp(phone: string) {
  return apiFetch<{ cooldownSeconds: number }>('/auth/otp/request', {
    method: 'POST',
    body: { phone },
  });
}

export function verifyOtp(phone: string, code: string) {
  return apiFetch<AuthSession>('/auth/otp/verify', {
    method: 'POST',
    body: { phone, code },
  });
}

export function fetchCurrentSession(token: string) {
  return apiFetch<{ user: AuthUser; workspace: AuthWorkspace | null }>('/auth/me', { token });
}

export function logout(token: string) {
  return apiFetch<null>('/auth/logout', { method: 'POST', token });
}
