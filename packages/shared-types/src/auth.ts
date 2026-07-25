import type { Category, CapacityModel, WorkspaceRole } from './enums.js';

/** JWT payload. `workspaceId`/`role` are null until onboarding completes. */
export interface AuthTokenPayload {
  sub: string;
  sid: string;
  workspaceId: string | null;
  role: WorkspaceRole | null;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
}

export interface AuthWorkspace {
  id: string;
  name: string;
  primaryCategory: Category;
  role: WorkspaceRole;
  capacityModel: CapacityModel;
  dailyCapacity: number | null;
  dailyCapacityHours: number | null;
}

export interface AuthSession {
  accessToken: string;
  user: AuthUser;
  workspace: AuthWorkspace | null;
}
