import type { CapacityModel } from '@amakan/shared-types';
import { useDaySchedule } from '../../hooks/useSchedule';
import { useCreateBlockedDate, useRemoveBlockedDate } from '../../hooks/useScheduleMutations';
import type { MonthDaySummary } from '../../api';
import { OrderListItem } from '@/features/orders/components/OrderList/OrderListItem';
import { formatCurrency, formatDate } from '@/shared/lib/format';

interface DayDetailProps {
  daySummary: MonthDaySummary;
  capacityModel: CapacityModel;
}

export function DayDetail({ daySummary, capacityModel }: DayDetailProps) {
  const { data, isLoading } = useDaySchedule(daySummary.date);
  const createBlockedDate = useCreateBlockedDate();
  const removeBlockedDate = useRemoveBlockedDate();

  function toggleBlocked() {
    if (daySummary.isBlocked) {
      removeBlockedDate.mutate(daySummary.date);
    } else {
      createBlockedDate.mutate({ date: daySummary.date });
    }
  }

  return (
    <section className="flex flex-col gap-md rounded-md border border-cream-300 bg-cream-50 p-md">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-ink-800">{formatDate(daySummary.date)}</h2>
        {capacityModel === 'MANUAL' && (
          <button
            type="button"
            onClick={toggleBlocked}
            disabled={createBlockedDate.isPending || removeBlockedDate.isPending}
            className="text-sm font-semibold text-terracotta-600 disabled:opacity-60"
          >
            {daySummary.isBlocked ? 'Unblock date' : 'Block date'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-sm text-sm">
        <div>
          <span className="text-ink-400">Due</span>
          <p className="font-semibold text-ink-900">{formatCurrency(daySummary.cashSummary.totalDue)}</p>
        </div>
        <div>
          <span className="text-ink-400">Collected</span>
          <p className="font-semibold text-ink-900">{formatCurrency(daySummary.cashSummary.totalCollected)}</p>
        </div>
        <div>
          <span className="text-ink-400">Remaining</span>
          <p className="font-semibold text-ink-900">{formatCurrency(daySummary.cashSummary.totalRemaining)}</p>
        </div>
      </div>

      {isLoading && <p className="text-ink-600">Loading orders…</p>}
      {data && data.orders.length === 0 && <p className="text-ink-600">No orders due this day.</p>}
      <div className="flex flex-col gap-sm">
        {data?.orders.map((order) => <OrderListItem key={order.id} order={order} />)}
      </div>
    </section>
  );
}
