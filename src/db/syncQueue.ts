import { db } from './schema';
import type { SyncQueueItem } from '@/types';

export const syncQueueOperations = {
  async add(item: Omit<SyncQueueItem, 'id' | 'timestamp'>): Promise<number> {
    const id = await db.syncQueue.add({
      ...item,
      timestamp: new Date(),
    });
    return id as number;
  },

  async getAll(userId?: string): Promise<SyncQueueItem[]> {
    if (userId) {
      return await db.syncQueue
        .where('userId')
        .equals(userId)
        .sortBy('timestamp');
    }
    return await db.syncQueue.orderBy('timestamp').toArray();
  },

  async remove(id: number): Promise<void> {
    await db.syncQueue.delete(id);
  },

  async clear(userId?: string): Promise<void> {
    if (userId) {
      await db.syncQueue.where('userId').equals(userId).delete();
    } else {
      await db.syncQueue.clear();
    }
  },

  async getByEntityId(entityId: string, entityType: string): Promise<SyncQueueItem | undefined> {
    return await db.syncQueue
      .where(['entityId', 'entityType'])
      .equals([entityId, entityType])
      .first();
  },
};
