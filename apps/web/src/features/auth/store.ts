import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthSession, AuthUser, AuthWorkspace } from '@amakan/shared-types';

interface SessionState {
  accessToken: string | null;
  user: AuthUser | null;
  workspace: AuthWorkspace | null;
  setSession: (session: AuthSession) => void;
  clearSession: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      accessToken: null,
      user: null,
      workspace: null,
      setSession: (session) =>
        set({ accessToken: session.accessToken, user: session.user, workspace: session.workspace }),
      clearSession: () => set({ accessToken: null, user: null, workspace: null }),
    }),
    { name: 'amakan-session' },
  ),
);
