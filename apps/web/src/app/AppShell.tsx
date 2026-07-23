import { useSessionStore } from '@/features/auth/store';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { CATEGORY_LABELS } from '@/shared/lib/category-labels';

/** Placeholder home screen — the order pipeline lands in Phase 3. */
export function AppShell() {
  const workspace = useSessionStore((s) => s.workspace);
  const user = useSessionStore((s) => s.user);
  const logoutMutation = useLogout();

  return (
    <main className="flex min-h-screen items-center justify-center p-lg">
      <div className="w-full max-w-sm rounded-lg bg-cream-50 p-xl shadow-sm">
        <h1 className="text-2xl font-semibold">{workspace?.name}</h1>
        <p className="mt-xs text-ink-600">{workspace ? CATEGORY_LABELS[workspace.primaryCategory] : null}</p>
        <p className="mt-md text-sm text-ink-600">
          Signed in as {user?.name} ({workspace?.role})
        </p>
        <p className="mt-lg text-sm text-ink-400">Order pipeline coming in Phase 3.</p>
        <button
          type="button"
          onClick={() => logoutMutation.mutate()}
          className="mt-lg rounded-md border border-cream-400 px-md py-sm text-sm font-semibold text-ink-800 transition-colors hover:border-terracotta-300"
        >
          Log out
        </button>
      </div>
    </main>
  );
}
