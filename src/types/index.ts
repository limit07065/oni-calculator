export type SyncStatus = 'synced' | 'pending' | 'conflict' | 'local';

export interface Note {
  id?: number;
  userId?: string;
  cloudId?: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  syncStatus?: SyncStatus;
}

export interface Tag {
  id?: number;
  userId?: string;
  cloudId?: string;
  name: string;
  color: string;
}

export interface UserPreference {
  key: string;
  value: string;
  userId?: string;
}

export interface FileData {
  id?: number;
  userId?: string;
  cloudId?: string;
  name: string;
  type: string;
  size: number;
  data: Blob;
  uploadedAt: Date;
  syncStatus?: SyncStatus;
}

export interface User {
  id: string;
  oktaId: string;
  email: string;
  name: string;
  picture?: string;
  authProvider: 'okta';
}

export interface SyncQueueItem {
  id?: number;
  userId?: string;
  entityId: string;
  entityType: 'note' | 'file' | 'tag';
  operation: 'create' | 'update' | 'delete';
  timestamp: Date;
  data?: any;
}

export interface AuthMode {
  mode: 'guest' | 'authenticated';
  user: User | null;
}
