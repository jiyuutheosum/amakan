interface UsageBarProps {
  label: string;
  used: number;
  limit: number;
}

export function UsageBar({ label, used, limit }: UsageBarProps) {
  const ratio = limit > 0 ? Math.min(1, used / limit) : 0;
  const atCap = used >= limit;
  const barColor = atCap ? 'bg-danger-500' : ratio >= 0.8 ? 'bg-amber-500' : 'bg-terracotta-500';

  return (
    <div className="flex flex-col gap-xs">
      <div className="flex items-center justify-between text-sm">
        <span className="text-ink-800">{label}</span>
        <span className={atCap ? 'font-semibold text-danger-700' : 'text-ink-600'}>
          {used} / {limit}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-cream-300">
        <div
          data-testid="usage-bar-fill"
          className={`h-full rounded-full ${barColor}`}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
    </div>
  );
}
