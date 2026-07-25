import { useMutation } from '@tanstack/react-query';
import { verifyGoogleLogin } from '../api';
import { useSessionStore } from '../store';

export function useVerifyGoogleLogin() {
  const setSession = useSessionStore((s) => s.setSession);
  return useMutation({
    mutationFn: (idToken: string) => verifyGoogleLogin(idToken),
    onSuccess: (session) => setSession(session),
  });
}
