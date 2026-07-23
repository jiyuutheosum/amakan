import type { OrderStage, PaymentStatus, ProductionStatus } from '@amakan/shared-types';
import type { BadgeTone } from '@/shared/components/Badge';

export const STAGE_LABELS: Record<OrderStage, string> = {
  INQUIRY: 'Inquiry',
  NEGOTIATING: 'Negotiating',
  CONFIRMED: 'Confirmed',
  FINISHED: 'Finished',
  CANCELLED: 'Cancelled',
};

export const STAGE_TONES: Record<OrderStage, BadgeTone> = {
  INQUIRY: 'neutral',
  NEGOTIATING: 'amber',
  CONFIRMED: 'terracotta',
  FINISHED: 'success',
  CANCELLED: 'danger',
};

export const PRODUCTION_LABELS: Record<ProductionStatus, string> = {
  NOT_STARTED: 'Not started',
  IN_PROGRESS: 'In progress',
  READY_FOR_PICKUP: 'Ready',
  COMPLETED: 'Completed',
};

export const PRODUCTION_TONES: Record<ProductionStatus, BadgeTone> = {
  NOT_STARTED: 'neutral',
  IN_PROGRESS: 'amber',
  READY_FOR_PICKUP: 'terracotta',
  COMPLETED: 'success',
};

export const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  UNPAID: 'Unpaid',
  DOWNPAYMENT_RECEIVED: 'Down payment received',
  PARTIALLY_PAID: 'Partially paid',
  FULLY_PAID: 'Fully paid',
};

export const PAYMENT_TONES: Record<PaymentStatus, BadgeTone> = {
  UNPAID: 'danger',
  DOWNPAYMENT_RECEIVED: 'amber',
  PARTIALLY_PAID: 'amber',
  FULLY_PAID: 'success',
};
