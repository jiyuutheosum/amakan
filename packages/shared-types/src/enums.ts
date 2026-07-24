/**
 * Order category — the 8 MTO business types Amakan targets.
 * CRAFTS_SOUVENIRS and FOOD_BAKED_GOODS are the beachhead categories
 * (full field depth in Phase 3); the rest get general-depth forms in Phase 8.
 */
export const CATEGORIES = [
  'CRAFTS_SOUVENIRS',
  'FOOD_BAKED_GOODS',
  'TAILORING_APPAREL',
  'FURNITURE_WOODWORKING',
  'SIGNAGE_PRINTING',
  'REPAIR_CONTRACTING',
  'CATERING_EVENTS',
  'JEWELRY_ACCESSORIES',
] as const;

export type Category = (typeof CATEGORIES)[number];

/**
 * Top-level order pipeline stage. Gates deletability:
 * INQUIRY/NEGOTIATING orders are staff-deletable one at a time;
 * CONFIRMED and beyond are never deleted, only moved to FINISHED or CANCELLED.
 */
export const ORDER_STAGES = [
  'INQUIRY',
  'NEGOTIATING',
  'CONFIRMED',
  'FINISHED',
  'CANCELLED',
] as const;

export type OrderStage = (typeof ORDER_STAGES)[number];

/** Independent production track — never collapsed into OrderStage. */
export const PRODUCTION_STATUSES = [
  'NOT_STARTED',
  'IN_PROGRESS',
  'READY_FOR_PICKUP',
  'COMPLETED',
] as const;

export type ProductionStatus = (typeof PRODUCTION_STATUSES)[number];

/** Independent payment track — never collapsed into OrderStage. */
export const PAYMENT_STATUSES = [
  'UNPAID',
  'DOWNPAYMENT_RECEIVED',
  'PARTIALLY_PAID',
  'FULLY_PAID',
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

/**
 * Tri-state down payment decision, kept separate from PaymentStatus so the
 * three states stay visually distinct at a glance:
 * UNSET = auto-filled "N/A" default before the owner has decided,
 * REQUIRED = down payment negotiated,
 * NOT_REQUIRED = owner explicitly toggled "no down payment".
 */
export const DOWN_PAYMENT_POLICIES = ['UNSET', 'REQUIRED', 'NOT_REQUIRED'] as const;

export type DownPaymentPolicy = (typeof DOWN_PAYMENT_POLICIES)[number];

/** Schedule capacity models. */
export const CAPACITY_MODELS = ['FIXED', 'DURATION', 'MANUAL'] as const;

export type CapacityModel = (typeof CAPACITY_MODELS)[number];

/** Workspace membership role. */
export const WORKSPACE_ROLES = ['OWNER', 'STAFF'] as const;

export type WorkspaceRole = (typeof WORKSPACE_ROLES)[number];

/** What a Maya Checkout attempt is collecting. */
export const PAYMENT_TYPES = ['DOWNPAYMENT', 'BALANCE'] as const;

export type PaymentType = (typeof PAYMENT_TYPES)[number];

/**
 * Lifecycle of a single Maya Checkout attempt — distinct from the order-level
 * PaymentStatus track. An order can have several attempts before one succeeds.
 */
export const PAYMENT_TRANSACTION_STATUSES = ['PENDING', 'PAID', 'FAILED', 'CANCELLED', 'EXPIRED'] as const;

export type PaymentTransactionStatus = (typeof PAYMENT_TRANSACTION_STATUSES)[number];

/** What Ama is flagging. Each maps to a specific scan in NudgesService. */
export const NUDGE_TYPES = ['DEADLINE_APPROACHING', 'OVERBOOKING_RISK', 'UNPAID_BALANCE'] as const;

export type NudgeType = (typeof NUDGE_TYPES)[number];

export const NUDGE_STATUSES = ['UNREAD', 'READ', 'DISMISSED'] as const;

export type NudgeStatus = (typeof NUDGE_STATUSES)[number];

/**
 * TRIAL = 14 days of full access from workspace creation, then a silent
 * (no-action-required) downgrade to FREE. PRO exists for a future paid
 * upgrade — nothing in Phase 9 sells it.
 */
export const WORKSPACE_TIERS = ['TRIAL', 'FREE', 'PRO'] as const;

export type WorkspaceTier = (typeof WORKSPACE_TIERS)[number];
