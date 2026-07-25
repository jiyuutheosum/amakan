import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ORDER_STAGES, PRODUCTION_STATUSES, PAYMENT_STATUSES, type OrderStage, type ProductionStatus, type PaymentStatus } from '@amakan/shared-types';
import { useOrder } from './hooks/useOrders';
import { useDeleteOrder, useUpdatePayment, useUpdateProductionStatus, useUpdateStage } from './hooks/useOrderMutations';
import { StatusBadges } from './components/StatusBadges';
import { PaymentToggle } from './components/PaymentToggle/PaymentToggle';
import { PhotoAnnotation } from './components/PhotoAnnotation/PhotoAnnotation';
import { PaymentLink } from './components/PaymentLink/PaymentLink';
import { formatCurrency, formatDate } from '@/shared/lib/format';
import { PAYMENT_LABELS, PRODUCTION_LABELS, STAGE_LABELS } from '@/shared/lib/order-status-labels';

const PENDING_STAGES: OrderStage[] = ['INQUIRY', 'NEGOTIATING'];

export function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { data: order, isLoading } = useOrder(orderId);
  const updateStageMutation = useUpdateStage(orderId ?? '');
  const updateProductionMutation = useUpdateProductionStatus(orderId ?? '');
  const updatePaymentMutation = useUpdatePayment(orderId ?? '');
  const deleteOrderMutation = useDeleteOrder();

  const [amountDraft, setAmountDraft] = useState<number | undefined>(undefined);

  useEffect(() => {
    setAmountDraft(order?.downPaymentAmount ? Number(order.downPaymentAmount) : undefined);
  }, [order?.downPaymentAmount]);

  if (isLoading || !order) return <p className="p-lg text-ink-600">Loading…</p>;

  const canDelete = PENDING_STAGES.includes(order.stage);
  const currentAmount = order.downPaymentAmount ? Number(order.downPaymentAmount) : undefined;
  const amountDirty = order.downPaymentPolicy === 'REQUIRED' && amountDraft !== currentAmount;

  function handleDelete() {
    if (!orderId) return;
    if (!window.confirm('Delete this order? This cannot be undone.')) return;
    deleteOrderMutation.mutate(orderId, { onSuccess: () => navigate('/orders') });
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-lg p-lg">
      <div>
        <h1 className="text-2xl font-semibold">{order.customerName}</h1>
        <p className="text-ink-600">{order.customerPhone}</p>
      </div>

      <StatusBadges stage={order.stage} productionStatus={order.productionStatus} paymentStatus={order.paymentStatus} />

      <section className="grid grid-cols-2 gap-sm text-sm">
        <div>
          <span className="text-ink-400">Total price</span>
          <p className="font-semibold text-ink-900">{formatCurrency(order.totalPrice)}</p>
        </div>
        <div>
          <span className="text-ink-400">Due</span>
          <p className="font-semibold text-ink-900">{formatDate(order.dueDate)}</p>
        </div>
      </section>

      {order.notes && <p className="text-sm text-ink-600">{order.notes}</p>}

      <section className="flex flex-col gap-sm">
        <h2 className="text-lg font-semibold text-ink-800">Negotiation</h2>
        <select
          aria-label="Negotiation stage"
          value={order.stage}
          onChange={(e) => updateStageMutation.mutate(e.target.value as OrderStage)}
          className="rounded-md border border-cream-400 bg-cream-50 px-md py-sm"
        >
          {ORDER_STAGES.map((stage) => (
            <option key={stage} value={stage}>
              {STAGE_LABELS[stage]}
            </option>
          ))}
        </select>
      </section>

      <section className="flex flex-col gap-sm">
        <h2 className="text-lg font-semibold text-ink-800">Production</h2>
        <select
          aria-label="Production status"
          value={order.productionStatus}
          onChange={(e) => updateProductionMutation.mutate(e.target.value as ProductionStatus)}
          className="rounded-md border border-cream-400 bg-cream-50 px-md py-sm"
        >
          {PRODUCTION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {PRODUCTION_LABELS[status]}
            </option>
          ))}
        </select>
      </section>

      <section className="flex flex-col gap-sm">
        <h2 className="text-lg font-semibold text-ink-800">Payment</h2>
        <PaymentToggle
          policy={order.downPaymentPolicy}
          amount={amountDraft}
          onPolicyChange={(policy) =>
            updatePaymentMutation.mutate({
              downPaymentPolicy: policy,
              downPaymentAmount: policy === 'REQUIRED' ? amountDraft : undefined,
            })
          }
          onAmountChange={setAmountDraft}
        />
        {amountDirty && (
          <button
            type="button"
            onClick={() => updatePaymentMutation.mutate({ downPaymentAmount: amountDraft })}
            className="self-start rounded-md border border-terracotta-400 px-md py-xs text-sm font-semibold text-terracotta-700"
          >
            Save amount
          </button>
        )}
        <select
          aria-label="Payment status"
          value={order.paymentStatus}
          onChange={(e) => updatePaymentMutation.mutate({ paymentStatus: e.target.value as PaymentStatus })}
          className="rounded-md border border-cream-400 bg-cream-50 px-md py-sm"
        >
          {PAYMENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {PAYMENT_LABELS[status]}
            </option>
          ))}
        </select>
      </section>

      <PaymentLink
        orderId={order.id}
        canRequestDownPayment={order.downPaymentPolicy === 'REQUIRED' && order.paymentStatus === 'UNPAID'}
        canRequestBalance={order.paymentStatus !== 'FULLY_PAID'}
      />

      <PhotoAnnotation orderId={order.id} photos={order.photos} />

      <section className="flex flex-col gap-sm">
        <h2 className="text-lg font-semibold text-ink-800">Edit history</h2>
        {order.editHistory.length === 0 && <p className="text-sm text-ink-400">No edits yet.</p>}
        <ul className="flex flex-col gap-xs text-sm">
          {order.editHistory.map((entry) => (
            <li key={entry.id} className="text-ink-600">
              <span className="font-semibold text-ink-800">{entry.actor.name ?? entry.actor.email}</span> changed{' '}
              {entry.field} from <span className="italic">{entry.previousValue ?? '—'}</span> to{' '}
              <span className="italic">{entry.newValue ?? '—'}</span>
              <span className="ml-xs text-ink-400">{formatDate(entry.createdAt)}</span>
            </li>
          ))}
        </ul>
      </section>

      {canDelete && (
        <button type="button" onClick={handleDelete} className="self-start text-sm font-semibold text-danger-700">
          Delete order
        </button>
      )}
    </div>
  );
}
