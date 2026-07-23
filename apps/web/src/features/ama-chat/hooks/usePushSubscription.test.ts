import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { usePushSubscription } from './usePushSubscription';
import { useSessionStore } from '@/features/auth/store';
import * as api from '../api';

vi.mock('../api');

function stubServiceWorkerEnv(registration: unknown) {
  Object.defineProperty(navigator, 'serviceWorker', {
    value: { ready: Promise.resolve(registration) },
    configurable: true,
  });
  Object.defineProperty(window, 'PushManager', { value: function PushManager() {}, configurable: true });
  Object.defineProperty(window, 'Notification', {
    value: { requestPermission: vi.fn().mockResolvedValue('granted') },
    configurable: true,
    writable: true,
  });
}

function makeRegistration(overrides: { existingSubscription?: unknown; newSubscription?: unknown } = {}) {
  return {
    pushManager: {
      getSubscription: vi.fn().mockResolvedValue(overrides.existingSubscription ?? null),
      subscribe: vi.fn().mockResolvedValue(
        overrides.newSubscription ?? {
          endpoint: 'https://push.example.com/abc',
          toJSON: () => ({ endpoint: 'https://push.example.com/abc', keys: { p256dh: 'p256dh-key', auth: 'auth-key' } }),
        },
      ),
    },
  };
}

describe('usePushSubscription', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv('VITE_VAPID_PUBLIC_KEY', 'dGVzdC12YXBpZC1rZXk'); // arbitrary base64url test value
    useSessionStore.setState({ accessToken: 'token-123' });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('reports unsupported when the VAPID key is not configured', () => {
    vi.stubEnv('VITE_VAPID_PUBLIC_KEY', '');
    stubServiceWorkerEnv(makeRegistration());
    const { result } = renderHook(() => usePushSubscription());
    expect(result.current.isSupported).toBe(false);
  });

  it('reflects an existing subscription on mount', async () => {
    stubServiceWorkerEnv(makeRegistration({ existingSubscription: { endpoint: 'https://push.example.com/abc' } }));
    const { result } = renderHook(() => usePushSubscription());
    await waitFor(() => expect(result.current.isSubscribed).toBe(true));
  });

  it('subscribes and registers the subscription with the backend', async () => {
    const registration = makeRegistration();
    stubServiceWorkerEnv(registration);
    vi.mocked(api.subscribeToPush).mockResolvedValue(null);

    const { result } = renderHook(() => usePushSubscription());
    await act(async () => {
      await result.current.subscribe();
    });

    expect(registration.pushManager.subscribe).toHaveBeenCalledWith(
      expect.objectContaining({ userVisibleOnly: true }),
    );
    expect(api.subscribeToPush).toHaveBeenCalledWith('token-123', {
      endpoint: 'https://push.example.com/abc',
      p256dh: 'p256dh-key',
      auth: 'auth-key',
    });
    expect(result.current.isSubscribed).toBe(true);
  });

  it('sets an error and does not subscribe when permission is denied', async () => {
    const registration = makeRegistration();
    stubServiceWorkerEnv(registration);
    (window.Notification as unknown as { requestPermission: () => Promise<string> }).requestPermission = vi
      .fn()
      .mockResolvedValue('denied');

    const { result } = renderHook(() => usePushSubscription());
    await act(async () => {
      await result.current.subscribe();
    });

    expect(registration.pushManager.subscribe).not.toHaveBeenCalled();
    expect(result.current.error).toMatch(/not granted/);
  });

  it('unsubscribes and notifies the backend', async () => {
    const unsubscribeFn = vi.fn().mockResolvedValue(true);
    const registration = makeRegistration({
      existingSubscription: { endpoint: 'https://push.example.com/abc', unsubscribe: unsubscribeFn },
    });
    stubServiceWorkerEnv(registration);
    vi.mocked(api.unsubscribeFromPush).mockResolvedValue(null);

    const { result } = renderHook(() => usePushSubscription());
    await waitFor(() => expect(result.current.isSubscribed).toBe(true));

    await act(async () => {
      await result.current.unsubscribe();
    });

    expect(api.unsubscribeFromPush).toHaveBeenCalledWith('token-123', 'https://push.example.com/abc');
    expect(unsubscribeFn).toHaveBeenCalled();
    expect(result.current.isSubscribed).toBe(false);
  });
});
