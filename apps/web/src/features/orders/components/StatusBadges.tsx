import { Badge } from '@/shared/components/Badge';
import {
  PAYMENT_LABELS,
  PAYMENT_TONES,
  PRODUCTION_LABELS,
  PRODUCTION_TONES,
  STAGE_LABELS,
  STAGE_TONES,
} from '@/shared/lib/order-status-labels';
import type { OrderStage, PaymentStatus, ProductionStatus } from '@amakan/shared-types';

interface StatusBadgesProps {
  stage: OrderStage;
  productionStatus: ProductionStatus;
  paymentStatus: PaymentStatus;
}

/**
 * Always renders all three tracks side by side — never collapses them into
 * one status, per the product principle that negotiation/production/payment
 * stay independently visible at a glance.
 */
export function StatusBadges({ stage, productionStatus, paymentStatus }: StatusBadgesProps) {
  return (
    <div className="flex flex-wrap gap-xs">
      <Badge tone={STAGE_TONES[stage]}>{STAGE_LABELS[stage]}</Badge>
      <Badge tone={PRODUCTION_TONES[productionStatus]}>{PRODUCTION_LABELS[productionStatus]}</Badge>
      <Badge tone={PAYMENT_TONES[paymentStatus]}>{PAYMENT_LABELS[paymentStatus]}</Badge>
    </div>
  );
}
