import { useMutation } from '@tanstack/react-query';
import { logout } from '../api';
import { useSessionStore } from '../store';

export function useLogout() {
  const accessToken = useSessionStore((s) => s.accessToken);
  const clearSession = useSessionStore((s) => s.clearSession);
  return useMutation({
    mutationFn: () => logout(accessToken ?? ''),
    onSettled: () => clearSession(),
  });
}
