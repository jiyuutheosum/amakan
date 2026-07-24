import { useQuery } from '@tanstack/react-query';
import { getBillingSummary } from '../api';
import { useSessionStore } from '@/features/auth/store';

export function useBillingSummary() {
  const accessToken = useSessionStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['billing'],
    queryFn: () => getBillingSummary(accessToken ?? ''),
    enabled: Boolean(accessToken),
  });
}
