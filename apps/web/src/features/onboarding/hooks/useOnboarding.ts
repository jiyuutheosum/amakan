import { useMutation } from '@tanstack/react-query';
import { createWorkspace, joinWorkspace, type CreateWorkspacePayload, type JoinWorkspacePayload } from '../api';
import { useSessionStore } from '@/features/auth/store';

export function useCreateWorkspace() {
  const accessToken = useSessionStore((s) => s.accessToken);
  const setSession = useSessionStore((s) => s.setSession);
  return useMutation({
    mutationFn: (payload: CreateWorkspacePayload) => createWorkspace(accessToken ?? '', payload),
    onSuccess: setSession,
  });
}

export function useJoinWorkspace() {
  const accessToken = useSessionStore((s) => s.accessToken);
  const setSession = useSessionStore((s) => s.setSession);
  return useMutation({
    mutationFn: (payload: JoinWorkspacePayload) => joinWorkspace(accessToken ?? '', payload),
    onSuccess: setSession,
  });
}
