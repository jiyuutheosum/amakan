import { Link } from 'react-router-dom';
import { useOrders } from '../../hooks/useOrders';
import { OrderListItem } from './OrderListItem';

export function OrderList() {
  const { data: orders, isLoading, isError } = useOrders();

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-md p-lg">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Orders</h1>
        <Link
          to="/orders/new"
          className="rounded-md bg-terracotta-500 px-md py-sm text-sm font-semibold text-cream-50 transition-colors hover:bg-terracotta-600"
        >
          New order
        </Link>
      </div>

      {isLoading && <p className="text-ink-600">Loading orders…</p>}
      {isError && <p className="text-danger-700">Couldn't load orders. Pull to refresh or try again.</p>}
      {orders && orders.length === 0 && (
        <p className="text-ink-600">No orders yet. Tap "New order" to log your first one.</p>
      )}

      <div className="flex flex-col gap-sm">
        {orders?.map((order) => <OrderListItem key={order.id} order={order} />)}
      </div>
    </div>
  );
}
