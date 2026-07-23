import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Client for Maya's Checkout v1 REST API. Field names follow Maya's public
 * documentation for that product; this hasn't been run against a live Maya
 * sandbox account, so treat exact field names as best-effort until verified
 * against real credentials.
 */

export interface CreateCheckoutInput {
  referenceNumber: string;
  orderId: string;
  amount: number;
  description: string;
}

export interface CreateCheckoutResult {
  checkoutId: string;
  redirectUrl: string;
}

export type MayaCheckoutStatus = 'PENDING' | 'PAYMENT_SUCCESS' | 'PAYMENT_FAILED' | 'PAYMENT_EXPIRED' | 'PAYMENT_CANCELLED';

@Injectable()
export class MayaService {
  constructor(private readonly config: ConfigService) {}

  async createCheckout(input: CreateCheckoutInput): Promise<CreateCheckoutResult> {
    const publicKey = this.config.get<string>('MAYA_PUBLIC_KEY');
    if (!publicKey) {
      throw new InternalServerErrorException('Maya is not configured');
    }

    const frontendUrl = this.config.get<string>('FRONTEND_URL', 'http://localhost:5173');

    const response = await fetch(`${this.apiBase()}/checkout/v1/checkouts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: this.basicAuthHeader(publicKey),
      },
      body: JSON.stringify({
        totalAmount: { value: input.amount, currency: 'PHP' },
        requestReferenceNumber: input.referenceNumber,
        items: [{ name: input.description, quantity: 1, totalAmount: { value: input.amount } }],
        redirectUrl: {
          success: `${frontendUrl}/orders/${input.orderId}?payment=success`,
          failure: `${frontendUrl}/orders/${input.orderId}?payment=failed`,
          cancel: `${frontendUrl}/orders/${input.orderId}?payment=cancelled`,
        },
      }),
    });

    if (!response.ok) {
      throw new InternalServerErrorException('Failed to create Maya checkout session');
    }

    const data = (await response.json()) as { checkoutId: string; redirectUrl: string };
    return { checkoutId: data.checkoutId, redirectUrl: data.redirectUrl };
  }

  /**
   * Authoritative status lookup — used to verify a webhook notification
   * server-side rather than trusting the webhook's own payload, since Maya's
   * classic Checkout webhooks aren't signed.
   */
  async getCheckoutStatus(checkoutId: string): Promise<MayaCheckoutStatus> {
    const secretKey = this.config.get<string>('MAYA_SECRET_KEY');
    if (!secretKey) {
      throw new InternalServerErrorException('Maya is not configured');
    }

    const response = await fetch(`${this.apiBase()}/checkout/v1/checkouts/${checkoutId}`, {
      headers: { Authorization: this.basicAuthHeader(secretKey) },
    });

    if (!response.ok) {
      throw new InternalServerErrorException('Failed to retrieve Maya checkout status');
    }

    const data = (await response.json()) as { status?: string; paymentStatus?: string };
    return (data.paymentStatus ?? data.status ?? 'PENDING') as MayaCheckoutStatus;
  }

  private basicAuthHeader(key: string): string {
    return `Basic ${Buffer.from(`${key}:`).toString('base64')}`;
  }

  private apiBase(): string {
    return this.config.get<string>('MAYA_API_BASE', 'https://pg-sandbox.paymaya.com');
  }
}
