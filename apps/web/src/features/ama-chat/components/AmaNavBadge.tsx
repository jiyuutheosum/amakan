import { useNudges } from '../hooks/useNudges';

/** Unread-nudge count shown next to the "Ama" nav link. */
export function AmaNavBadge() {
  const { data: nudges } = useNudges();
  const unreadCount = nudges?.filter((n) => n.status === 'UNREAD').length ?? 0;

  if (unreadCount === 0) return null;

  return (
    <span className="rounded-full bg-terracotta-500 px-xs text-xs font-semibold text-cream-50">{unreadCount}</span>
  );
}
