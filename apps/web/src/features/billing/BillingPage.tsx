import { Badge, type BadgeTone } from '@/shared/components/Badge';
import { useBillingSummary } from './hooks/useBilling';
import { UsageBar } from './components/UsageBar';
import type { WorkspaceTier } from '@amakan/shared-types';

const TIER_LABELS: Record<WorkspaceTier, string> = {
  TRIAL: 'Trial',
  FREE: 'Free',
  PRO: 'Pro',
};

const TIER_TONES: Record<WorkspaceTier, BadgeTone> = {
  TRIAL: 'amber',
  FREE: 'neutral',
  PRO: 'terracotta',
};

export function BillingPage() {
  const { data: summary, isLoading } = useBillingSummary();

  if (isLoading || !summary) {
    return <p className="p-lg text-ink-600">Loading…</p>;
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-lg p-lg">
      <div>
        <h1 className="text-2xl font-semibold">Billing</h1>
        <div className="mt-sm flex items-center gap-sm">
          <Badge tone={TIER_TONES[summary.tier]}>{TIER_LABELS[summary.tier]}</Badge>
          {summary.trialDaysRemaining !== null && (
            <span className="text-sm text-ink-600">
              {summary.trialDaysRemaining === 0
                ? 'Trial ends today'
                : `${summary.trialDaysRemaining} day${summary.trialDaysRemaining === 1 ? '' : 's'} left in trial`}
            </span>
          )}
        </div>
      </div>

      {summary.tier === 'FREE' && (
        <p className="rounded-md border border-cream-300 bg-cream-100 p-md text-sm text-ink-600">
          Your trial has ended and this workspace is now on the Free plan. Limits below reflect Free — reach out to
          upgrade for more room.
        </p>
      )}

      <section className="flex flex-col gap-md">
        <h2 className="text-lg font-semibold text-ink-800">Usage</h2>
        <UsageBar label="Staff seats" used={summary.usage.seats} limit={summary.limits.maxSeats} />
        <UsageBar label="Order photos" used={summary.usage.orderPhotos} limit={summary.limits.maxOrderPhotos} />
        <UsageBar
          label="Ama alerts this month"
          used={summary.usage.pushSendsThisMonth}
          limit={summary.limits.maxPushSendsPerMonth}
        />
      </section>
    </div>
  );
}
