import { apiFetch } from '@/shared/lib/api-client';
import type { AuthSession, Category } from '@amakan/shared-types';

export interface CreateWorkspacePayload {
  name: string;
  primaryCategory: Category;
  ownerName: string;
}

export interface JoinWorkspacePayload {
  inviteCode: string;
  staffName: string;
}

export function createWorkspace(token: string, payload: CreateWorkspacePayload) {
  return apiFetch<AuthSession>('/workspaces', { method: 'POST', token, body: payload });
}

export function joinWorkspace(token: string, payload: JoinWorkspacePayload) {
  return apiFetch<AuthSession>('/workspaces/join', { method: 'POST', token, body: payload });
}
