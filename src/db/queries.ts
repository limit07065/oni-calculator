import { db } from './schema';
import type { Note, Tag } from '@/types';

export const noteQueries = {
  getAll: async () => {
    return await db.notes.orderBy('updatedAt').reverse().toArray();
  },

  getById: async (id: number) => {
    return await db.notes.get(id);
  },

  create: async (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date();
    return await db.notes.add({
      ...note,
      createdAt: now,
      updatedAt: now,
    });
  },

  update: async (id: number, updates: Partial<Note>) => {
    return await db.notes.update(id, {
      ...updates,
      updatedAt: new Date(),
    });
  },

  delete: async (id: number) => {
    return await db.notes.delete(id);
  },

  searchByTitle: async (query: string) => {
    return await db.notes
      .filter((note) => note.title.toLowerCase().includes(query.toLowerCase()))
      .toArray();
  },

  getByTag: async (tag: string) => {
    return await db.notes
      .filter((note) => note.tags.includes(tag))
      .toArray();
  },
};

export const tagQueries = {
  getAll: async () => {
    return await db.tags.toArray();
  },

  create: async (tag: Omit<Tag, 'id'>) => {
    return await db.tags.add(tag);
  },

  delete: async (id: number) => {
    return await db.tags.delete(id);
  },

  getByName: async (name: string) => {
    return await db.tags.where('name').equals(name).first();
  },
};

export const fileQueries = {
  getAll: async () => {
    return await db.files.orderBy('uploadedAt').reverse().toArray();
  },

  getById: async (id: number) => {
    return await db.files.get(id);
  },

  upload: async (file: File) => {
    return await db.files.add({
      name: file.name,
      type: file.type,
      size: file.size,
      data: file,
      uploadedAt: new Date(),
    });
  },

  delete: async (id: number) => {
    return await db.files.delete(id);
  },
};

export const preferenceQueries = {
  get: async (key: string) => {
    const pref = await db.preferences.get(key);
    return pref?.value;
  },

  set: async (key: string, value: string) => {
    return await db.preferences.put({ key, value });
  },

  delete: async (key: string) => {
    return await db.preferences.delete(key);
  },

  getAll: async () => {
    return await db.preferences.toArray();
  },
};
