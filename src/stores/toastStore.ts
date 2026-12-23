import { create } from 'zustand';

export interface ToastItem {
  id: number;
  message: string;
  icon: string;
}

interface ToastStore {
  toast: ToastItem | null;
  showToast: (message: string, icon?: string) => void;
  clearToast: () => void;
}

let timer: ReturnType<typeof setTimeout> | null = null;
let nextId = 1;

export const useToastStore = create<ToastStore>((set) => ({
  toast: null,
  showToast: (message, icon = '🍟') => {
    if (timer) clearTimeout(timer);
    const id = nextId++;
    set({ toast: { id, message, icon } });
    timer = setTimeout(() => {
      set((s) => (s.toast?.id === id ? { toast: null } : s));
    }, 3200);
  },
  clearToast: () => {
    if (timer) clearTimeout(timer);
    set({ toast: null });
  },
}));
