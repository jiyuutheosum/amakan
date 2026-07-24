import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './AppShell';
import { OrderList } from '@/features/orders/components/OrderList/OrderList';
import { OrderCreatePage } from '@/features/orders/OrderCreatePage';
import { OrderDetailPage } from '@/features/orders/OrderDetailPage';
import { SchedulePage } from '@/features/schedule/SchedulePage';
import { AmaChatPage } from '@/features/ama-chat/AmaChatPage';
import { BillingPage } from '@/features/billing/BillingPage';
import { StrategyPage } from '@/features/strategy/StrategyPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="orders" replace />} />
        <Route path="orders" element={<OrderList />} />
        <Route path="orders/new" element={<OrderCreatePage />} />
        <Route path="orders/:orderId" element={<OrderDetailPage />} />
        <Route path="schedule" element={<SchedulePage />} />
        <Route path="ama" element={<AmaChatPage />} />
        <Route path="billing" element={<BillingPage />} />
        <Route path="strategy" element={<StrategyPage />} />
      </Route>
    </Routes>
  );
}
