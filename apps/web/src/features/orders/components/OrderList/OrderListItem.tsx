import { Link } from 'react-router-dom';
import type { OrderListItem as OrderListItemType } from '../../api';
import { StatusBadges } from '../StatusBadges';
import { summarizeOrder } from '../../lib/order-summary';
import { formatCurrency, formatDate } from '@/shared/lib/format';

export function OrderListItem({ order }: { order: OrderListItemType }) {
  const summary = summarizeOrder(order.category, order.categoryFields);

  return (
    <Link
      to={`/orders/${order.id}`}
      className="block rounded-md border border-cream-300 bg-cream-50 p-md transition-colors hover:border-terracotta-300"
    >
      <div className="flex items-start justify-between gap-md">
        <div>
          <p className="font-semibold text-ink-900">{order.customerName}</p>
          {summary && <p className="text-sm text-ink-600">{summary}</p>}
        </div>
        <p className="whitespace-nowrap font-semibold text-ink-900">{formatCurrency(order.totalPrice)}</p>
      </div>
      <p className="mt-xs text-sm text-ink-400">{formatDate(order.dueDate)}</p>
      <div className="mt-sm">
        <StatusBadges stage={order.stage} productionStatus={order.productionStatus} paymentStatus={order.paymentStatus} />
      </div>
    </Link>
  );
}
