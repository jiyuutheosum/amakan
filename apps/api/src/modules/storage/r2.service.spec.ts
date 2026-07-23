import { ConfigService } from '@nestjs/config';
import { InternalServerErrorException } from '@nestjs/common';
import { R2Service } from './r2.service';

const sendMock = jest.fn().mockResolvedValue({});
jest.mock('@aws-sdk/client-s3', () => ({
  S3Client: jest.fn().mockImplementation(() => ({ send: sendMock })),
  PutObjectCommand: jest.fn().mockImplementation((input) => ({ input })),
  DeleteObjectCommand: jest.fn().mockImplementation((input) => ({ input })),
}));

const getSignedUrlMock = jest.fn().mockResolvedValue('https://r2.example.com/signed-url');
jest.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: (...args: unknown[]) => getSignedUrlMock(...args),
}));

function configWith(values: Record<string, string>) {
  return { get: jest.fn((key: string, fallback?: string) => values[key] ?? fallback) } as unknown as ConfigService;
}

describe('R2Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws if no bucket is configured when creating an upload URL', async () => {
    const service = new R2Service(configWith({}));
    await expect(service.createUploadUrl('orders/1/photo.jpg', 'image/jpeg')).rejects.toThrow(
      InternalServerErrorException,
    );
  });

  it('generates a presigned upload URL when configured', async () => {
    const service = new R2Service(configWith({ R2_BUCKET: 'amakan-photos' }));
    const url = await service.createUploadUrl('orders/1/photo.jpg', 'image/jpeg');
    expect(url).toBe('https://r2.example.com/signed-url');
    expect(getSignedUrlMock).toHaveBeenCalled();
  });

  it('deletes an object by key', async () => {
    const service = new R2Service(configWith({ R2_BUCKET: 'amakan-photos' }));
    await service.deleteObject('orders/1/photo.jpg');
    expect(sendMock).toHaveBeenCalled();
  });

  it('builds a public URL from the configured base', () => {
    const service = new R2Service(configWith({ R2_BUCKET: 'amakan-photos', R2_PUBLIC_URL_BASE: 'https://cdn.amakan.app' }));
    expect(service.publicUrl('orders/1/photo.jpg')).toBe('https://cdn.amakan.app/orders/1/photo.jpg');
  });
});
