import { NavLink, Outlet } from 'react-router-dom';
import { ClipboardList, Calendar, CreditCard, Lightbulb, LogOut } from 'lucide-react';
import { useSessionStore } from '@/features/auth/store';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { PendingChangesIndicator } from '@/features/orders/components/PendingChangesIndicator/PendingChangesIndicator';
import { AmaWidget } from '@/features/ama-chat/components/AmaWidget';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-xs text-sm font-semibold ${
    isActive ? 'text-terracotta-700' : 'text-ink-600 hover:text-terracotta-600'
  }`;

/** Persistent header (workspace name, nav, logout) around every authenticated route. */
export function AppShell() {
  const workspace = useSessionStore((s) => s.workspace);
  const logoutMutation = useLogout();

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-cream-300 bg-cream-50 px-lg py-md">
        <NavLink to="/orders" className="font-display text-lg font-semibold text-ink-900">
          {workspace?.name ?? 'Amakan'}
        </NavLink>
        <nav className="flex items-center gap-md">
          <PendingChangesIndicator />
          <NavLink to="/orders" className={navLinkClass}>
            <ClipboardList className="h-4 w-4" />
            Orders
          </NavLink>
          <NavLink to="/schedule" className={navLinkClass}>
            <Calendar className="h-4 w-4" />
            Schedule
          </NavLink>
          <NavLink to="/billing" className={navLinkClass}>
            <CreditCard className="h-4 w-4" />
            Billing
          </NavLink>
          <NavLink to="/strategy" className={navLinkClass}>
            <Lightbulb className="h-4 w-4" />
            Strategy
          </NavLink>
          <button
            type="button"
            onClick={() => logoutMutation.mutate()}
            className="flex items-center gap-xs text-sm font-semibold text-ink-600 hover:text-terracotta-600"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </nav>
      </header>
      <Outlet />
      <AmaWidget />
    </div>
  );
}
