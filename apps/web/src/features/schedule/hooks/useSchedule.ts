import { useQuery } from '@tanstack/react-query';
import { getDaySchedule, getMonthSchedule } from '../api';
import { useSessionStore } from '@/features/auth/store';

export function useMonthSchedule(year: number, month: number) {
  const accessToken = useSessionStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['schedule', 'month', year, month],
    queryFn: () => getMonthSchedule(accessToken ?? '', year, month),
    enabled: Boolean(accessToken),
  });
}

export function useDaySchedule(date: string | null) {
  const accessToken = useSessionStore((s) => s.accessToken);
  return useQuery({
    queryKey: ['schedule', 'day', date],
    queryFn: () => getDaySchedule(accessToken ?? '', date as string),
    enabled: Boolean(accessToken) && Boolean(date),
  });
}
