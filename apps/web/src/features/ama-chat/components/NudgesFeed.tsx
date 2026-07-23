import { useNudges } from '../hooks/useNudges';
import { useDismissNudge, useMarkNudgeRead } from '../hooks/useNudgeMutations';
import { NUDGE_TYPE_LABELS } from '@/shared/lib/nudge-labels';

export function NudgesFeed() {
  const { data: nudges, isLoading } = useNudges();
  const markRead = useMarkNudgeRead();
  const dismiss = useDismissNudge();

  if (isLoading) return <p className="text-sm text-ink-600">Loading…</p>;
  if (!nudges || nudges.length === 0) {
    return <p className="text-sm text-ink-400">Nothing needs your attention right now.</p>;
  }

  return (
    <ul className="flex flex-col gap-sm">
      {nudges.map((nudge) => (
        <li
          key={nudge.id}
          className={`flex items-start justify-between gap-sm rounded-md border p-sm ${
            nudge.status === 'UNREAD' ? 'border-terracotta-300 bg-terracotta-50' : 'border-cream-300 bg-cream-50'
          }`}
        >
          <div>
            <p className="text-sm text-ink-800">{nudge.message}</p>
            <p className="text-xs text-ink-400">{NUDGE_TYPE_LABELS[nudge.type]}</p>
          </div>
          <div className="flex shrink-0 gap-xs">
            {nudge.status === 'UNREAD' && (
              <button
                type="button"
                onClick={() => markRead.mutate(nudge.id)}
                className="text-xs font-semibold text-terracotta-600"
              >
                Mark read
              </button>
            )}
            <button
              type="button"
              onClick={() => dismiss.mutate(nudge.id)}
              className="text-xs font-semibold text-danger-700"
            >
              Dismiss
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
