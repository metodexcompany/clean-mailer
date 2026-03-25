import { create } from 'zustand';
import { EmailHeader, EmailDetail, CategorizedEmail } from '../../shared/types';

interface EmailState {
  emails: EmailHeader[];
  selectedEmail: EmailDetail | null;
  categories: Record<string, string>; // emailId -> categoryId
  loading: boolean;
  categorizing: boolean;
  applying: boolean;
  currentFolder: string;
  error: string | null;

  setEmails: (emails: EmailHeader[]) => void;
  setSelectedEmail: (email: EmailDetail | null) => void;
  setCategories: (cats: CategorizedEmail[]) => void;
  setCachedCategories: (cache: Record<string, string>) => void;
  setLoading: (loading: boolean) => void;
  setCategorizing: (categorizing: boolean) => void;
  setApplying: (applying: boolean) => void;
  setCurrentFolder: (folder: string) => void;
  setError: (error: string | null) => void;

  fetchEmails: (folder?: string) => Promise<void>;
  categorizeEmails: () => Promise<void>;
  applyCategoriesToMail: () => Promise<{ success: number; failed: number }>;
  openEmail: (id: string) => Promise<void>;
}

export const useEmailStore = create<EmailState>((set, get) => ({
  emails: [],
  selectedEmail: null,
  categories: {},
  loading: false,
  categorizing: false,
  applying: false,
  currentFolder: 'INBOX',
  error: null,

  setEmails: (emails) => set({ emails }),
  setSelectedEmail: (email) => set({ selectedEmail: email }),
  setCategories: (cats) =>
    set((state) => {
      const updated = { ...state.categories };
      for (const c of cats) {
        updated[c.emailId] = c.category;
      }
      return { categories: updated };
    }),
  setCachedCategories: (cache) =>
    set((state) => ({ categories: { ...state.categories, ...cache } })),
  setLoading: (loading) => set({ loading }),
  setCategorizing: (categorizing) => set({ categorizing }),
  setApplying: (applying) => set({ applying }),
  setCurrentFolder: (folder) => set({ currentFolder: folder }),
  setError: (error) => set({ error }),

  fetchEmails: async (folder?: string) => {
    const targetFolder = folder || get().currentFolder;
    set({ loading: true, error: null, currentFolder: targetFolder });
    try {
      const emails = await window.electronAPI.email.fetch(targetFolder, 500, 0);
      set({ emails, loading: false });
    } catch (err: any) {
      set({ loading: false, error: err.message || 'Failed to fetch emails' });
    }
  },

  categorizeEmails: async () => {
    const { emails } = get();
    if (emails.length === 0) return;

    set({ categorizing: true });
    try {
      const results = await window.electronAPI.categorize.batch(emails);
      get().setCategories(results);
      set({ categorizing: false });
    } catch (err: any) {
      set({ categorizing: false, error: err.message || 'Categorization failed' });
    }
  },

  applyCategoriesToMail: async () => {
    const { emails, categories, currentFolder } = get();
    const categorized = emails.filter((e) => categories[e.id]);
    if (categorized.length === 0) return { success: 0, failed: 0 };

    set({ applying: true });
    try {
      const assignments = categorized.map((e) => ({
        emailId: e.id,
        seq: parseInt(e.id, 10),
        category: categories[e.id],
        folder: currentFolder,
      }));
      const result = await window.electronAPI.categorize.apply(assignments);
      set({ applying: false });
      return result;
    } catch (err: any) {
      set({ applying: false, error: err.message || 'Failed to apply categories' });
      return { success: 0, failed: 0 };
    }
  },

  openEmail: async (id: string) => {
    try {
      const detail = await window.electronAPI.email.getDetail(id);
      set({ selectedEmail: detail });
    } catch (err: any) {
      set({ error: err.message || 'Failed to load email' });
    }
  },
}));
