import { apiFetch } from '@/shared/lib/api-client';
import type { StrategyModule } from '@amakan/shared-types';

export function getStrategyModules(token: string) {
  return apiFetch<StrategyModule[]>('/strategy', { token });
}
