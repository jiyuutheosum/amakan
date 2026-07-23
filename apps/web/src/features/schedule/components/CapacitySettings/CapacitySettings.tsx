import { useState, type FormEvent } from 'react';
import { CAPACITY_MODELS, type CapacityModel } from '@amakan/shared-types';
import { useUpdateCapacitySettings } from '../../hooks/useScheduleMutations';
import { useSessionStore } from '@/features/auth/store';
import { ApiError } from '@/shared/lib/api-client';

const MODEL_LABELS: Record<CapacityModel, string> = {
  FIXED: 'Fixed orders/day',
  DURATION: 'Work-hours/day',
  MANUAL: 'Manually block dates',
};

const inputClass =
  'rounded-md border border-cream-400 bg-cream-50 px-md py-sm text-base text-ink-900 focus:border-terracotta-500 focus:outline-none focus:ring-2 focus:ring-terracotta-100';

/** Owner-only. Staff can still block/unblock dates on the calendar itself. */
export function CapacitySettings() {
  const workspace = useSessionStore((s) => s.workspace);
  const mutation = useUpdateCapacitySettings();
  const [model, setModel] = useState<CapacityModel>(workspace?.capacityModel ?? 'MANUAL');
  const [dailyCapacity, setDailyCapacity] = useState<number | undefined>(workspace?.dailyCapacity ?? undefined);
  const [dailyCapacityHours, setDailyCapacityHours] = useState<number | undefined>(
    workspace?.dailyCapacityHours ?? undefined,
  );

  if (workspace?.role !== 'OWNER') return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    mutation.mutate({
      capacityModel: model,
      dailyCapacity: model === 'FIXED' ? dailyCapacity : undefined,
      dailyCapacityHours: model === 'DURATION' ? dailyCapacityHours : undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-sm rounded-md border border-cream-300 bg-cream-50 p-md">
      <h2 className="text-lg font-semibold text-ink-800">Capacity settings</h2>

      <div role="radiogroup" aria-label="Capacity model" className="grid grid-cols-3 gap-xs">
        {CAPACITY_MODELS.map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={model === m}
            onClick={() => setModel(m)}
            className={`rounded-md border px-sm py-sm text-sm font-semibold transition-colors ${
              model === m
                ? 'border-terracotta-500 bg-terracotta-50 text-terracotta-700'
                : 'border-cream-400 bg-cream-50 text-ink-600 hover:border-terracotta-300'
            }`}
          >
            {MODEL_LABELS[m]}
          </button>
        ))}
      </div>

      {model === 'FIXED' && (
        <label htmlFor="dailyCapacity" className="flex flex-col gap-xs text-sm font-semibold text-ink-800">
          Max orders per day
          <input
            id="dailyCapacity"
            type="number"
            min={1}
            value={dailyCapacity ?? ''}
            onChange={(e) => setDailyCapacity(e.target.value === '' ? undefined : Number(e.target.value))}
            className={inputClass}
          />
        </label>
      )}

      {model === 'DURATION' && (
        <label htmlFor="dailyCapacityHours" className="flex flex-col gap-xs text-sm font-semibold text-ink-800">
          Max work-hours per day
          <input
            id="dailyCapacityHours"
            type="number"
            min={0.5}
            step="0.5"
            value={dailyCapacityHours ?? ''}
            onChange={(e) => setDailyCapacityHours(e.target.value === '' ? undefined : Number(e.target.value))}
            className={inputClass}
          />
        </label>
      )}

      {mutation.isError && (
        <p role="alert" className="text-sm text-danger-700">
          {mutation.error instanceof ApiError ? mutation.error.message : 'Could not save capacity settings.'}
        </p>
      )}

      <button
        type="submit"
        disabled={mutation.isPending}
        className="self-start rounded-md bg-terracotta-500 px-md py-sm text-sm font-semibold text-cream-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {mutation.isPending ? 'Saving…' : 'Save'}
      </button>
    </form>
  );
}
