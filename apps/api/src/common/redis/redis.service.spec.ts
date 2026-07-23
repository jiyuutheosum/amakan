import { ConfigService } from '@nestjs/config';
import { RedisService } from './redis.service';

const mockClient = {
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
  incr: jest.fn(),
  expire: jest.fn(),
  ttl: jest.fn(),
  disconnect: jest.fn(),
};

jest.mock('ioredis', () => {
  return { __esModule: true, default: jest.fn(() => mockClient) };
});

describe('RedisService', () => {
  let service: RedisService;

  beforeEach(() => {
    jest.clearAllMocks();
    const config = { get: jest.fn().mockReturnValue('redis://localhost:6379') } as unknown as ConfigService;
    service = new RedisService(config);
  });

  it('sets a key without EX when no ttl given', async () => {
    await service.set('foo', 'bar');
    expect(mockClient.set).toHaveBeenCalledWith('foo', 'bar');
  });

  it('sets a key with EX when ttl given', async () => {
    await service.set('foo', 'bar', 300);
    expect(mockClient.set).toHaveBeenCalledWith('foo', 'bar', 'EX', 300);
  });

  it('disconnects on module destroy', async () => {
    await service.onModuleDestroy();
    expect(mockClient.disconnect).toHaveBeenCalled();
  });
});
