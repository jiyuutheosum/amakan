import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';
import { useSessionStore } from '@/features/auth/store';
import * as ordersApi from '@/features/orders/api';

vi.mock('@/features/orders/api');

describe('App', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSessionStore.getState().clearSession();
    localStorage.clear();
    window.history.pushState({}, '', '/orders');
  });

  it('shows the landing page at the root path', () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(screen.getByRole('heading', { name: /never lose track of a negotiated order/i })).toBeInTheDocument();
  });

  it('shows the login flow when there is no session', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Welcome to Amakan' })).toBeInTheDocument();
  });

  it('shows onboarding once authenticated but without a workspace', () => {
    useSessionStore.getState().setSession({
      accessToken: 'token-123',
      user: { id: 'user-1', email: 'ana@example.com', name: null },
      workspace: null,
    });
    render(<App />);
    expect(screen.getByText('Set up your workspace')).toBeInTheDocument();
  });

  it('shows the app shell (orders home) once a workspace is set', async () => {
    vi.mocked(ordersApi.listOrders).mockResolvedValue([]);
    useSessionStore.getState().setSession({
      accessToken: 'token-123',
      user: { id: 'user-1', email: 'ana@example.com', name: 'Ana' },
      workspace: {
        id: 'ws-1',
        name: 'Ana Crafts',
        primaryCategory: 'CRAFTS_SOUVENIRS',
        role: 'OWNER',
        capacityModel: 'MANUAL',
        dailyCapacity: null,
        dailyCapacityHours: null,
      },
    });
    render(<App />);
    expect(screen.getByRole('link', { name: 'Ana Crafts' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Orders' })).toBeInTheDocument();
  });
});
