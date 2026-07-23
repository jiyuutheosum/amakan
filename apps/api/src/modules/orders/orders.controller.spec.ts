import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { PhotosService } from './photos/photos.service';

describe('OrdersController', () => {
  let controller: OrdersController;
  let orders: jest.Mocked<
    Pick<OrdersService, 'create' | 'findAll' | 'findOne' | 'update' | 'updateStage' | 'updateProductionStatus' | 'updatePayment' | 'remove'>
  >;
  let photos: jest.Mocked<Pick<PhotosService, 'createUploadUrl' | 'create' | 'remove'>>;

  const payload = { sub: 'user-1', sid: 's', workspaceId: 'ws-1', role: 'OWNER' as const };

  beforeEach(() => {
    orders = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      updateStage: jest.fn(),
      updateProductionStatus: jest.fn(),
      updatePayment: jest.fn(),
      remove: jest.fn(),
    };
    photos = { createUploadUrl: jest.fn(), create: jest.fn(), remove: jest.fn() };
    controller = new OrdersController(orders as unknown as OrdersService, photos as unknown as PhotosService);
  });

  it('creates an order scoped to the current workspace', async () => {
    const dto = { category: 'CRAFTS_SOUVENIRS' as const, customerName: 'Ben', customerPhone: 'p', totalPrice: 1, categoryFields: {} };
    await controller.create(payload, dto);
    expect(orders.create).toHaveBeenCalledWith('ws-1', 'user-1', dto);
  });

  it('lists orders with optional filters', async () => {
    await controller.findAll(payload, 'CONFIRMED', 'FOOD_BAKED_GOODS');
    expect(orders.findAll).toHaveBeenCalledWith('ws-1', { stage: 'CONFIRMED', category: 'FOOD_BAKED_GOODS' });
  });

  it('updates the stage track independently', async () => {
    await controller.updateStage(payload, 'order-1', { stage: 'CONFIRMED' });
    expect(orders.updateStage).toHaveBeenCalledWith('ws-1', 'user-1', 'order-1', { stage: 'CONFIRMED' });
  });

  it('updates the production track independently', async () => {
    await controller.updateProductionStatus(payload, 'order-1', { productionStatus: 'IN_PROGRESS' });
    expect(orders.updateProductionStatus).toHaveBeenCalledWith('ws-1', 'user-1', 'order-1', {
      productionStatus: 'IN_PROGRESS',
    });
  });

  it('updates the payment track independently', async () => {
    await controller.updatePayment(payload, 'order-1', { paymentStatus: 'FULLY_PAID' });
    expect(orders.updatePayment).toHaveBeenCalledWith('ws-1', 'user-1', 'order-1', { paymentStatus: 'FULLY_PAID' });
  });

  it('deletes an order', async () => {
    await controller.remove(payload, 'order-1');
    expect(orders.remove).toHaveBeenCalledWith('ws-1', 'order-1');
  });

  it('presigns a photo upload', async () => {
    const dto = { contentType: 'image/jpeg' as const, fileName: 'cake.jpg' };
    await controller.presignPhoto(payload, 'order-1', dto);
    expect(photos.createUploadUrl).toHaveBeenCalledWith('ws-1', 'order-1', dto);
  });

  it('registers an uploaded photo with its annotation', async () => {
    const dto = { key: 'orders/order-1/photo.jpg', annotation: 'Front view' };
    await controller.createPhoto(payload, 'order-1', dto);
    expect(photos.create).toHaveBeenCalledWith('ws-1', 'order-1', 'user-1', dto);
  });

  it('removes a photo', async () => {
    await controller.removePhoto(payload, 'order-1', 'photo-1');
    expect(photos.remove).toHaveBeenCalledWith('ws-1', 'order-1', 'photo-1');
  });
});
