import { useNudges } from '../hooks/useNudges';

/** Unread-nudge count shown on the floating Ama button. */
export function AmaUnreadBadge() {
  const { data: nudges } = useNudges();
  const unreadCount = nudges?.filter((n) => n.status === 'UNREAD').length ?? 0;

  if (unreadCount === 0) return null;

  return (
    <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta-500 px-xs text-xs font-semibold text-cream-50">
      {unreadCount}
    </span>
  );
}
