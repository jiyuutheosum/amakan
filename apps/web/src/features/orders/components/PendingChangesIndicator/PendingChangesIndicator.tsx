import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useQueryClient } from '@tanstack/react-query';
import { getPendingActions, syncPendingActions } from '../../offline-queue';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { useSessionStore } from '@/features/auth/store';

/** Shown app-wide (via AppShell) whenever the offline write queue is non-empty. */
export function PendingChangesIndicator() {
  const isOnline = useOnlineStatus();
  const token = useSessionStore((s) => s.accessToken) ?? '';
  const queryClient = useQueryClient();
  const [isSyncing, setIsSyncing] = useState(false);
  const pendingActions = useLiveQuery(() => getPendingActions(), []);
  const pendingCount = pendingActions?.length ?? 0;

  async function runSync() {
    if (!token || isSyncing) return;
    setIsSyncing(true);
    try {
      await syncPendingActions(token);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    } finally {
      setIsSyncing(false);
    }
  }

  useEffect(() => {
    // Re-fires on reconnect and whenever the queue shrinks (progress was made) or first
    // loads with items already in it — but not repeatedly at an unchanged count, so a
    // persistent failure doesn't turn into a retry storm hammering the server.
    if (isOnline && pendingCount > 0) {
      runSync();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline, pendingCount]);

  if (pendingCount === 0) return null;

  return (
    <div className="flex items-center gap-xs rounded-full border border-amber-300 bg-amber-100 px-sm py-[0.125rem] text-xs font-semibold text-ink-800">
      <span>{isSyncing ? 'Syncing…' : `${pendingCount} pending ${pendingCount === 1 ? 'change' : 'changes'}`}</span>
      {!isOnline && <span className="text-ink-400">(offline)</span>}
      {isOnline && !isSyncing && (
        <button type="button" onClick={runSync} className="underline decoration-dotted">
          Sync now
        </button>
      )}
    </div>
  );
}
