import { useCallback, useEffect, useState } from 'react';
import { subscribeToPush, unsubscribeFromPush } from '../api';
import { urlBase64ToUint8Array } from '../lib/push-key';
import { useSessionStore } from '@/features/auth/store';

function isPushSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    'serviceWorker' in navigator &&
    typeof window !== 'undefined' &&
    'PushManager' in window &&
    Boolean(import.meta.env.VITE_VAPID_PUBLIC_KEY)
  );
}

export function usePushSubscription() {
  const token = useSessionStore((s) => s.accessToken) ?? '';
  const isSupported = isPushSupported();
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupported) return;
    navigator.serviceWorker.ready
      .then((registration) => registration.pushManager.getSubscription())
      .then((subscription) => setIsSubscribed(Boolean(subscription)))
      .catch(() => undefined);
  }, [isSupported]);

  const subscribe = useCallback(async () => {
    if (!isSupported) return;
    setError(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setError('Notification permission was not granted.');
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(import.meta.env.VITE_VAPID_PUBLIC_KEY) as BufferSource,
      });
      const json = subscription.toJSON();
      await subscribeToPush(token, {
        endpoint: json.endpoint as string,
        p256dh: json.keys?.p256dh as string,
        auth: json.keys?.auth as string,
      });
      setIsSubscribed(true);
    } catch {
      setError('Could not enable notifications. Please try again.');
    }
  }, [isSupported, token]);

  const unsubscribe = useCallback(async () => {
    if (!isSupported) return;
    setError(null);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await unsubscribeFromPush(token, subscription.endpoint);
        await subscription.unsubscribe();
      }
      setIsSubscribed(false);
    } catch {
      setError('Could not disable notifications. Please try again.');
    }
  }, [isSupported, token]);

  return { isSupported, isSubscribed, subscribe, unsubscribe, error };
}
