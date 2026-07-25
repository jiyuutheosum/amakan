import { beforeEach, describe, expect, it } from 'vitest';
import { useSessionStore } from './store';
import type { AuthSession } from '@amakan/shared-types';

const session: AuthSession = {
  accessToken: 'token-123',
  user: { id: 'user-1', email: 'ana@example.com', name: 'Ana' },
  workspace: {
    id: 'ws-1',
    name: 'Ana Crafts',
    primaryCategory: 'CRAFTS_SOUVENIRS',
    role: 'OWNER',
    capacityModel: 'MANUAL',
    dailyCapacity: null,
    dailyCapacityHours: null,
  },
};

describe('useSessionStore', () => {
  beforeEach(() => {
    useSessionStore.getState().clearSession();
    localStorage.clear();
  });

  it('starts with no session', () => {
    const state = useSessionStore.getState();
    expect(state.accessToken).toBeNull();
    expect(state.user).toBeNull();
    expect(state.workspace).toBeNull();
  });

  it('stores the full session on setSession', () => {
    useSessionStore.getState().setSession(session);
    const state = useSessionStore.getState();
    expect(state.accessToken).toBe('token-123');
    expect(state.user).toEqual(session.user);
    expect(state.workspace).toEqual(session.workspace);
  });

  it('clears everything on clearSession', () => {
    useSessionStore.getState().setSession(session);
    useSessionStore.getState().clearSession();
    const state = useSessionStore.getState();
    expect(state.accessToken).toBeNull();
    expect(state.user).toBeNull();
    expect(state.workspace).toBeNull();
  });
});
