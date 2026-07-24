import type { WorkspaceTier } from './enums.js';

/** Length of the full-access trial granted at workspace creation. */
export const TRIAL_DAYS = 14;

export interface TierLimits {
  maxSeats: number;
  maxOrderPhotos: number;
  maxPushSendsPerMonth: number;
}

/**
 * Placeholder cap values — tune freely, nothing downstream hardcodes these
 * numbers. TRIAL mirrors PRO (full access during the trial window); FREE is
 * the permanent post-trial tier since this phase doesn't build a paid
 * upgrade purchase flow.
 */
export const TIER_LIMITS: Record<WorkspaceTier, TierLimits> = {
  TRIAL: { maxSeats: 10, maxOrderPhotos: 500, maxPushSendsPerMonth: 500 },
  PRO: { maxSeats: 10, maxOrderPhotos: 500, maxPushSendsPerMonth: 500 },
  FREE: { maxSeats: 2, maxOrderPhotos: 30, maxPushSendsPerMonth: 30 },
};

export interface BillingUsage {
  seats: number;
  orderPhotos: number;
  pushSendsThisMonth: number;
}

export interface BillingSummary {
  /** The tier actually in effect right now (a lapsed TRIAL reports as FREE here). */
  tier: WorkspaceTier;
  /** Null once the trial has lapsed or the workspace was never on TRIAL. */
  trialEndsAt: string | null;
  trialDaysRemaining: number | null;
  limits: TierLimits;
  usage: BillingUsage;
}
