import { Link, Outlet } from 'react-router-dom';
import { useSessionStore } from '@/features/auth/store';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { PendingChangesIndicator } from '@/features/orders/components/PendingChangesIndicator/PendingChangesIndicator';
import { AmaNavBadge } from '@/features/ama-chat/components/AmaNavBadge';

/** Persistent header (workspace name, logout) around every authenticated route. */
export function AppShell() {
  const workspace = useSessionStore((s) => s.workspace);
  const logoutMutation = useLogout();

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-cream-300 bg-cream-50 px-lg py-md">
        <Link to="/orders" className="font-display text-lg font-semibold text-ink-900">
          {workspace?.name ?? 'Amakan'}
        </Link>
        <nav className="flex items-center gap-md">
          <PendingChangesIndicator />
          <Link to="/orders" className="text-sm font-semibold text-ink-600 hover:text-terracotta-600">
            Orders
          </Link>
          <Link to="/schedule" className="text-sm font-semibold text-ink-600 hover:text-terracotta-600">
            Schedule
          </Link>
          <Link
            to="/ama"
            className="flex items-center gap-xs text-sm font-semibold text-ink-600 hover:text-terracotta-600"
          >
            Ama
            <AmaNavBadge />
          </Link>
          <Link to="/billing" className="text-sm font-semibold text-ink-600 hover:text-terracotta-600">
            Billing
          </Link>
          <Link to="/strategy" className="text-sm font-semibold text-ink-600 hover:text-terracotta-600">
            Strategy
          </Link>
          <button
            type="button"
            onClick={() => logoutMutation.mutate()}
            className="text-sm font-semibold text-ink-600 hover:text-terracotta-600"
          >
            Log out
          </button>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
