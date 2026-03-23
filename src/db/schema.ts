import Dexie, { type EntityTable } from 'dexie';
import type { Note, Tag, FileData, UserPreference, SyncQueueItem } from '@/types';

const db = new Dexie('OniDatabase') as Dexie & {
  notes: EntityTable<Note, 'id'>;
  tags: EntityTable<Tag, 'id'>;
  files: EntityTable<FileData, 'id'>;
  preferences: EntityTable<UserPreference, 'key'>;
  syncQueue: EntityTable<SyncQueueItem, 'id'>;
};

// Version 1: Initial schema
db.version(1).stores({
  notes: '++id, title, createdAt, updatedAt, *tags',
  tags: '++id, &name',
  files: '++id, name, type, uploadedAt',
  preferences: 'key',
});

// Version 2: Add sync fields for cloud integration
db.version(2).stores({
  notes: '++id, userId, cloudId, title, createdAt, updatedAt, syncStatus, *tags',
  tags: '++id, userId, cloudId, &name',
  files: '++id, userId, cloudId, name, type, uploadedAt, syncStatus',
  preferences: 'key, userId',
  syncQueue: '++id, userId, entityType, operation, timestamp',
}).upgrade(async (tx) => {
  // Add default values for new fields
  await tx.table('notes').toCollection().modify((note: Note) => {
    note.userId = note.userId || undefined;
    note.cloudId = note.cloudId || undefined;
    note.syncStatus = note.syncStatus || 'local';
  });
  
  await tx.table('files').toCollection().modify((file: FileData) => {
    file.userId = file.userId || undefined;
    file.cloudId = file.cloudId || undefined;
    file.syncStatus = file.syncStatus || 'local';
  });
  
  await tx.table('tags').toCollection().modify((tag: Tag) => {
    tag.userId = tag.userId || undefined;
    tag.cloudId = tag.cloudId || undefined;
  });
});

export { db };
export type { Note, Tag, FileData, UserPreference, SyncQueueItem };
