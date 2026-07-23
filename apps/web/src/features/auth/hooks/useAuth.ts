import { useMutation } from '@tanstack/react-query';
import { requestOtp, verifyOtp } from '../api';
import { useSessionStore } from '../store';

export function useRequestOtp() {
  return useMutation({
    mutationFn: (phone: string) => requestOtp(phone),
  });
}

export function useVerifyOtp() {
  const setSession = useSessionStore((s) => s.setSession);
  return useMutation({
    mutationFn: ({ phone, code }: { phone: string; code: string }) => verifyOtp(phone, code),
    onSuccess: (session) => setSession(session),
  });
}
