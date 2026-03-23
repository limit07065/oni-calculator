import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  lastSyncTime: string | null;
  setLastSyncTime: (time: string) => void;
  
  syncStatus: 'synced' | 'syncing' | 'offline' | 'error';
  setSyncStatus: (status: 'synced' | 'syncing' | 'offline' | 'error') => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'system',
      setTheme: (theme) => set({ theme }),
      
      sidebarOpen: true,
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      
      searchQuery: '',
      setSearchQuery: (query) => set({ searchQuery: query }),
      
      lastSyncTime: null,
      setLastSyncTime: (time) => set({ lastSyncTime: time }),
      
      syncStatus: 'synced',
      setSyncStatus: (status) => set({ syncStatus: status }),
    }),
    {
      name: 'oni-app-storage',
    }
  )
);
