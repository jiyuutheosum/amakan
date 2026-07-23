import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import webpush from 'web-push';

export interface PushSubscriptionKeys {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export type PushSendResult = 'sent' | 'expired';

/** Thin wrapper around `web-push`, configured from VAPID env vars at construction. */
@Injectable()
export class PushService {
  constructor(config: ConfigService) {
    const publicKey = config.get<string>('VAPID_PUBLIC_KEY');
    const privateKey = config.get<string>('VAPID_PRIVATE_KEY');
    const contactEmail = config.get<string>('VAPID_CONTACT_EMAIL', 'support@amakan.app');
    if (publicKey && privateKey) {
      webpush.setVapidDetails(`mailto:${contactEmail}`, publicKey, privateKey);
    }
  }

  /**
   * Returns 'expired' (rather than throwing) on a 404/410 from the push
   * service — that's the browser telling us the subscription is dead, and
   * the caller should delete it, not treat it as a transient failure.
   */
  async send(subscription: PushSubscriptionKeys, payload: Record<string, unknown>): Promise<PushSendResult> {
    try {
      await webpush.sendNotification(
        { endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } },
        JSON.stringify(payload),
      );
      return 'sent';
    } catch (error) {
      const statusCode = (error as { statusCode?: number }).statusCode;
      if (statusCode === 404 || statusCode === 410) {
        return 'expired';
      }
      throw error;
    }
  }
}
