import { EditHistoryService } from './edit-history.service';
import { PrismaService } from '../../../prisma/prisma.service';

describe('EditHistoryService', () => {
  let prisma: any;
  let service: EditHistoryService;

  beforeEach(() => {
    prisma = { orderEditHistory: { createMany: jest.fn() } };
    service = new EditHistoryService(prisma as PrismaService);
  });

  it('does nothing when nothing changed', async () => {
    await service.logChanges('order-1', 'user-1', { name: 'Ana' }, { name: 'Ana' });
    expect(prisma.orderEditHistory.createMany).not.toHaveBeenCalled();
  });

  it('logs only the fields that changed', async () => {
    await service.logChanges(
      'order-1',
      'user-1',
      { name: 'Ana', notes: 'old', stage: 'INQUIRY' },
      { name: 'Ana', notes: 'new', stage: 'NEGOTIATING' },
    );
    expect(prisma.orderEditHistory.createMany).toHaveBeenCalledWith({
      data: [
        { orderId: 'order-1', actorId: 'user-1', field: 'notes', previousValue: 'old', newValue: 'new' },
        { orderId: 'order-1', actorId: 'user-1', field: 'stage', previousValue: 'INQUIRY', newValue: 'NEGOTIATING' },
      ],
    });
  });

  it('treats undefined previous/new values as null', async () => {
    await service.logChanges('order-1', 'user-1', {}, { notes: 'first note' });
    expect(prisma.orderEditHistory.createMany).toHaveBeenCalledWith({
      data: [{ orderId: 'order-1', actorId: 'user-1', field: 'notes', previousValue: null, newValue: 'first note' }],
    });
  });
});
