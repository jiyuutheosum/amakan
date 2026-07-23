import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createBlockedDate, removeBlockedDate, updateCapacitySettings, type UpdateCapacityPayload } from '../api';
import { useSessionStore } from '@/features/auth/store';

function useToken() {
  return useSessionStore((s) => s.accessToken) ?? '';
}

export function useCreateBlockedDate() {
  const token = useToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ date, reason }: { date: string; reason?: string }) => createBlockedDate(token, date, reason),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['schedule', 'month'] }),
  });
}

export function useRemoveBlockedDate() {
  const token = useToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (date: string) => removeBlockedDate(token, date),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['schedule', 'month'] }),
  });
}

export function useUpdateCapacitySettings() {
  const token = useToken();
  const setSession = useSessionStore((s) => s.setSession);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateCapacityPayload) => updateCapacitySettings(token, payload),
    onSuccess: (session) => {
      setSession(session);
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
    },
  });
}
