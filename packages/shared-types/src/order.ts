import type {
  Category,
  OrderStage,
  ProductionStatus,
  PaymentStatus,
  DownPaymentPolicy,
} from './enums.js';

/** Core fields shared by every order regardless of category. */
export interface OrderCore {
  id: string;
  workspaceId: string;
  category: Category;
  customerName: string;
  customerPhone: string;
  stage: OrderStage;
  productionStatus: ProductionStatus;
  paymentStatus: PaymentStatus;
  downPaymentPolicy: DownPaymentPolicy;
  downPaymentAmount: string | null;
  totalPrice: string;
  dueDate: string | null;
  notes: string | null;
  /** Only meaningful when the workspace's capacityModel is DURATION. */
  estimatedHours: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Category-specific fields live in a validated JSON bag, keyed by category. */
export interface OrderWithCategoryFields<TFields = Record<string, unknown>> extends OrderCore {
  categoryFields: TFields;
}

export interface EditHistoryEntry {
  id: string;
  orderId: string;
  actorId: string;
  actorName: string;
  field: string;
  previousValue: string | null;
  newValue: string | null;
  createdAt: string;
}
