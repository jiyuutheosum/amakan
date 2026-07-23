import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PhotoAnnotation } from './PhotoAnnotation';
import { useSessionStore } from '@/features/auth/store';
import * as api from '../../api';

vi.mock('../../api');

function renderWithClient(photos: ReturnType<typeof makePhoto>[] = []) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PhotoAnnotation orderId="order-1" photos={photos} />
    </QueryClientProvider>,
  );
}

function makePhoto(overrides: Partial<{ id: string; url: string; annotation: string | null }> = {}) {
  return { id: 'photo-1', url: 'https://cdn.example.com/photo.jpg', annotation: null, createdAt: '2026-01-01T00:00:00.000Z', ...overrides };
}

describe('PhotoAnnotation', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSessionStore.setState({ accessToken: 'token-123' });
  });

  it('renders existing photos with their annotation', () => {
    renderWithClient([makePhoto({ annotation: 'Front view' })]);
    expect(screen.getByText('Front view')).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://cdn.example.com/photo.jpg');
  });

  it('disables upload until a file is chosen', () => {
    renderWithClient();
    expect(screen.getByRole('button', { name: 'Upload' })).toBeDisabled();
  });

  it('presigns, uploads to R2, and registers the photo record on submit', async () => {
    vi.mocked(api.presignPhoto).mockResolvedValue({ uploadUrl: 'https://r2.example.com/put', key: 'orders/order-1/x.jpg' });
    vi.mocked(api.uploadFileToR2).mockResolvedValue(undefined);
    vi.mocked(api.createPhotoRecord).mockResolvedValue(makePhoto());

    const user = userEvent.setup();
    renderWithClient();

    const file = new File(['data'], 'cake.jpg', { type: 'image/jpeg' });
    await user.upload(screen.getByLabelText('Add a photo'), file);
    await user.type(screen.getByLabelText('Annotation'), 'Front view');
    await user.click(screen.getByRole('button', { name: 'Upload' }));

    await vi.waitFor(() => {
      expect(api.createPhotoRecord).toHaveBeenCalledWith('token-123', 'order-1', 'orders/order-1/x.jpg', 'Front view');
    });
    expect(api.uploadFileToR2).toHaveBeenCalledWith('https://r2.example.com/put', file);
  });

  it('removes a photo', async () => {
    vi.mocked(api.deletePhoto).mockResolvedValue(null);
    const user = userEvent.setup();
    renderWithClient([makePhoto()]);
    await user.click(screen.getByRole('button', { name: 'Remove' }));
    await vi.waitFor(() => {
      expect(api.deletePhoto).toHaveBeenCalledWith('token-123', 'order-1', 'photo-1');
    });
  });
});
