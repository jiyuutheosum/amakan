import { apiFetch } from '@/shared/lib/api-client';
import type { AuthSession, AuthUser, AuthWorkspace } from '@amakan/shared-types';

export function verifyGoogleLogin(idToken: string) {
  return apiFetch<AuthSession>('/auth/google/verify', {
    method: 'POST',
    body: { idToken },
  });
}

export function fetchCurrentSession(token: string) {
  return apiFetch<{ user: AuthUser; workspace: AuthWorkspace | null }>('/auth/me', { token });
}

export function logout(token: string) {
  return apiFetch<null>('/auth/logout', { method: 'POST', token });
}
