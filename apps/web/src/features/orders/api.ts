import { apiFetch } from '@/shared/lib/api-client';
import type {
  Category,
  DownPaymentPolicy,
  OrderStage,
  PaymentLinkResponse,
  PaymentStatus,
  PaymentType,
  ProductionStatus,
} from '@amakan/shared-types';

export interface OrderListItem {
  id: string;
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
  estimatedHours: string | null;
  categoryFields: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface OrderPhotoRecord {
  id: string;
  url: string;
  annotation: string | null;
  createdAt: string;
}

export interface OrderEditHistoryRecord {
  id: string;
  field: string;
  previousValue: string | null;
  newValue: string | null;
  createdAt: string;
  actor: { id: string; name: string | null; email: string };
}

export interface OrderDetail extends OrderListItem {
  photos: OrderPhotoRecord[];
  editHistory: OrderEditHistoryRecord[];
  createdBy: { id: string; name: string | null; email: string };
}

export interface CreateOrderPayload {
  category: Category;
  customerName: string;
  customerPhone: string;
  totalPrice: number;
  dueDate?: string;
  notes?: string;
  downPaymentPolicy?: DownPaymentPolicy;
  downPaymentAmount?: number;
  estimatedHours?: number;
  categoryFields: Record<string, unknown>;
}

export type UpdateOrderPayload = Partial<Omit<CreateOrderPayload, 'category'>> & { category?: Category };

export interface UpdatePaymentPayload {
  downPaymentPolicy?: DownPaymentPolicy;
  downPaymentAmount?: number;
  paymentStatus?: PaymentStatus;
}

export function listOrders(token: string, filters: { stage?: OrderStage; category?: Category } = {}) {
  const params = new URLSearchParams();
  if (filters.stage) params.set('stage', filters.stage);
  if (filters.category) params.set('category', filters.category);
  const qs = params.toString();
  return apiFetch<OrderListItem[]>(`/orders${qs ? `?${qs}` : ''}`, { token });
}

export function getOrder(token: string, orderId: string) {
  return apiFetch<OrderDetail>(`/orders/${orderId}`, { token });
}

export function createOrder(token: string, payload: CreateOrderPayload) {
  return apiFetch<OrderListItem>('/orders', { method: 'POST', token, body: payload });
}

export function updateOrder(token: string, orderId: string, payload: UpdateOrderPayload) {
  return apiFetch<OrderListItem>(`/orders/${orderId}`, { method: 'PATCH', token, body: payload });
}

export function updateStage(token: string, orderId: string, stage: OrderStage) {
  return apiFetch<OrderListItem>(`/orders/${orderId}/stage`, { method: 'PATCH', token, body: { stage } });
}

export function updateProductionStatus(token: string, orderId: string, productionStatus: ProductionStatus) {
  return apiFetch<OrderListItem>(`/orders/${orderId}/production-status`, {
    method: 'PATCH',
    token,
    body: { productionStatus },
  });
}

export function updatePayment(token: string, orderId: string, payload: UpdatePaymentPayload) {
  return apiFetch<OrderListItem>(`/orders/${orderId}/payment`, { method: 'PATCH', token, body: payload });
}

export function deleteOrder(token: string, orderId: string) {
  return apiFetch<null>(`/orders/${orderId}`, { method: 'DELETE', token });
}

export function presignPhoto(token: string, orderId: string, contentType: string, fileName: string) {
  return apiFetch<{ uploadUrl: string; key: string }>(`/orders/${orderId}/photos/presign`, {
    method: 'POST',
    token,
    body: { contentType, fileName },
  });
}

export async function uploadFileToR2(uploadUrl: string, file: File): Promise<void> {
  const response = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type },
    body: file,
  });
  if (!response.ok) {
    throw new Error('Photo upload failed. Please try again.');
  }
}

export function createPhotoRecord(token: string, orderId: string, key: string, annotation?: string) {
  return apiFetch<OrderPhotoRecord>(`/orders/${orderId}/photos`, {
    method: 'POST',
    token,
    body: { key, annotation },
  });
}

export function deletePhoto(token: string, orderId: string, photoId: string) {
  return apiFetch<null>(`/orders/${orderId}/photos/${photoId}`, { method: 'DELETE', token });
}

export function createPaymentLink(token: string, orderId: string, type: PaymentType) {
  return apiFetch<PaymentLinkResponse>(`/orders/${orderId}/payments/link`, {
    method: 'POST',
    token,
    body: { type },
  });
}
