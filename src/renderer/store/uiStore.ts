import { create } from 'zustand';

interface UIState {
  activeCategory: string | null; // null = show all
  searchQuery: string;
  showSettings: boolean;
  connected: boolean;
  provider: 'imap' | 'gmail' | null;
  email: string | null;

  setActiveCategory: (category: string | null) => void;
  setSearchQuery: (query: string) => void;
  setShowSettings: (show: boolean) => void;
  setConnectionStatus: (connected: boolean, provider: 'imap' | 'gmail' | null, email: string | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeCategory: null,
  searchQuery: '',
  showSettings: false,
  connected: false,
  provider: null,
  email: null,

  setActiveCategory: (category) => set({ activeCategory: category }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setShowSettings: (show) => set({ showSettings: show }),
  setConnectionStatus: (connected, provider, email) =>
    set({ connected, provider, email }),
}));
