import { useNavigate } from 'react-router-dom';
import { OrderForm } from './components/OrderForm/OrderForm';
import { useCreateOrder } from './hooks/useOrderMutations';
import { useSessionStore } from '@/features/auth/store';
import { ApiError } from '@/shared/lib/api-client';
import type { OrderFormValues } from './types';
import type { CreateOrderPayload } from './api';

export function OrderCreatePage() {
  const navigate = useNavigate();
  const workspace = useSessionStore((s) => s.workspace);
  const createOrderMutation = useCreateOrder();

  if (!workspace) return null;
  const primaryCategory = workspace.primaryCategory;

  function handleSubmit(values: OrderFormValues) {
    const payload: CreateOrderPayload = {
      category: primaryCategory,
      customerName: values.customerName,
      customerPhone: values.customerPhone,
      totalPrice: values.totalPrice,
      dueDate: values.dueDate || undefined,
      notes: values.notes || undefined,
      downPaymentPolicy: values.downPaymentPolicy,
      downPaymentAmount: values.downPaymentAmount,
      estimatedHours: values.estimatedHours,
      categoryFields: values.categoryFields,
    };
    createOrderMutation.mutate(payload, {
      // null means it was queued offline (see useCreateOrder) — no id yet, so
      // there's nothing to navigate to; the pending-changes indicator covers
      // the "this will sync later" feedback.
      onSuccess: (order) => navigate(order ? `/orders/${order.id}` : '/orders'),
    });
  }

  return (
    <div className="mx-auto w-full max-w-lg p-lg">
      <h1 className="mb-lg text-2xl font-semibold">New order</h1>
      <OrderForm
        category={primaryCategory}
        onSubmit={handleSubmit}
        isSubmitting={createOrderMutation.isPending}
        submitLabel="Create order"
        errorMessage={createOrderMutation.error instanceof ApiError ? createOrderMutation.error.message : undefined}
      />
    </div>
  );
}
