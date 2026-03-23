import { db } from '@/db/schema';
import { syncQueueOperations } from '@/db/syncQueue';
import type { Note, FileData } from '@/types';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export class SyncService {
  private accessToken: string | null = null;

  setAccessToken(token: string | null) {
    this.accessToken = token;
  }

  private async apiRequest(endpoint: string, options: RequestInit = {}) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    return response.json();
  }

  async pushChanges(userId: string): Promise<void> {
    try {
      // Get all items that need syncing
      const pendingNotes = await db.notes
        .where('syncStatus')
        .equals('pending')
        .or('syncStatus')
        .equals('local')
        .and((note) => !note.userId || note.userId === userId)
        .toArray();

      const pendingFiles = await db.files
        .where('syncStatus')
        .equals('pending')
        .or('syncStatus')
        .equals('local')
        .and((file) => !file.userId || file.userId === userId)
        .toArray();

      // Convert files to base64 for transfer
      const filesWithData = await Promise.all(
        pendingFiles.map(async (file) => ({
          ...file,
          data: await this.blobToBase64(file.data),
        }))
      );

      const result = await this.apiRequest('/sync/push', {
        method: 'POST',
        body: JSON.stringify({
          notes: pendingNotes.map((note) => ({
            id: note.id,
            cloudId: note.cloudId,
            title: note.title,
            content: note.content,
            tags: note.tags,
          })),
          files: filesWithData.map((file) => ({
            id: file.id,
            cloudId: file.cloudId,
            name: file.name,
            type: file.type,
            size: file.size,
            data: file.data,
          })),
        }),
      });

      // Update local records with cloud IDs
      if (result.results.notes) {
        for (const mapping of result.results.notes) {
          await db.notes.update(mapping.localId, {
            cloudId: mapping.cloudId,
            userId,
            syncStatus: 'synced',
          });
        }
      }

      if (result.results.files) {
        for (const mapping of result.results.files) {
          await db.files.update(mapping.localId, {
            cloudId: mapping.cloudId,
            userId,
            syncStatus: 'synced',
          });
        }
      }

      // Clear sync queue
      await syncQueueOperations.clear(userId);
    } catch (error) {
      console.error('Error pushing changes:', error);
      throw error;
    }
  }

  async pullChanges(lastSyncTime?: string): Promise<string> {
    try {
      const result = await this.apiRequest(
        `/sync/pull?lastSyncTime=${lastSyncTime || new Date(0).toISOString()}`,
        {
          method: 'GET',
        }
      );

      // Update local database with cloud changes
      for (const note of result.notes) {
        const existing = await db.notes.where('cloudId').equals(note.id).first();
        
        if (existing) {
          await db.notes.update(existing.id!, {
            title: note.title,
            content: note.content,
            tags: note.tags,
            updatedAt: new Date(note.updatedAt),
            syncStatus: 'synced',
          });
        } else {
          await db.notes.add({
            cloudId: note.id,
            userId: note.userId,
            title: note.title,
            content: note.content,
            tags: note.tags,
            createdAt: new Date(note.createdAt),
            updatedAt: new Date(note.updatedAt),
            syncStatus: 'synced',
          });
        }
      }

      // Handle deletions
      if (result.deletions?.notes) {
        for (const cloudId of result.deletions.notes) {
          const note = await db.notes.where('cloudId').equals(cloudId).first();
          if (note?.id) {
            await db.notes.delete(note.id);
          }
        }
      }

      if (result.deletions?.files) {
        for (const cloudId of result.deletions.files) {
          const file = await db.files.where('cloudId').equals(cloudId).first();
          if (file?.id) {
            await db.files.delete(file.id);
          }
        }
      }

      return result.syncTime as string;
    } catch (error) {
      console.error('Error pulling changes:', error);
      throw error;
    }
  }

  async fullSync(userId: string, lastSyncTime?: string): Promise<string> {
    try {
      // First pull changes from cloud
      const newSyncTime = await this.pullChanges(lastSyncTime);
      
      // Then push local changes
      await this.pushChanges(userId);
      
      return newSyncTime as string;
    } catch (error) {
      console.error('Error during full sync:', error);
      throw error;
    }
  }

  async resolveConflict(
    localItem: Note | FileData,
    cloudItem: Note | FileData,
    resolution: 'local' | 'cloud'
  ): Promise<void> {
    if (resolution === 'local') {
      // Keep local version, push to cloud
      await db.notes.update(localItem.id!, { syncStatus: 'pending' });
    } else {
      // Keep cloud version, update local
      await db.notes.update(localItem.id!, {
        ...cloudItem,
        syncStatus: 'synced',
      });
    }
  }

  private async blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        resolve(base64.split(',')[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async migrateGuestData(userId: string): Promise<void> {
    try {
      // Mark all guest data as pending for sync
      await db.notes.toCollection().modify((note) => {
        note.userId = userId;
        note.syncStatus = 'pending';
      });

      await db.files.toCollection().modify((file) => {
        file.userId = userId;
        file.syncStatus = 'pending';
      });

      await db.tags.toCollection().modify((tag) => {
        tag.userId = userId;
      });

      // Perform full sync to push guest data to cloud
      await this.fullSync(userId);
    } catch (error) {
      console.error('Error migrating guest data:', error);
      throw error;
    }
  }
}

export const syncService = new SyncService();
