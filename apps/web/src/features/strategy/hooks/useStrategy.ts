import { useQuery } from '@tanstack/react-query';
import { getStrategyModules } from '../api';
import { useSessionStore } from '@/features/auth/store';

export function useStrategyModules() {
  const accessToken = useSessionStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['strategy'],
    queryFn: () => getStrategyModules(accessToken ?? ''),
    enabled: Boolean(accessToken),
    staleTime: 60 * 60 * 1000, // static-ish content, no need to refetch often
  });
}
