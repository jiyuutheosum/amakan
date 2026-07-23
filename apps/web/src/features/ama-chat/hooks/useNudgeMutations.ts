import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateNudgeStatus } from '../api';
import { useSessionStore } from '@/features/auth/store';

function useToken() {
  return useSessionStore((s) => s.accessToken) ?? '';
}

export function useMarkNudgeRead() {
  const token = useToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (nudgeId: string) => updateNudgeStatus(token, nudgeId, 'READ'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ama', 'nudges'] }),
  });
}

export function useDismissNudge() {
  const token = useToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (nudgeId: string) => updateNudgeStatus(token, nudgeId, 'DISMISSED'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ama', 'nudges'] }),
  });
}
