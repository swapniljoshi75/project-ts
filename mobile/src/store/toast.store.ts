import { create } from 'zustand';

export type Toast = { id: number; message: string; tone: 'success' | 'error' | 'info' };

type ToastState = {
  toast: Toast | null;
  show: (message: string, tone?: Toast['tone']) => void;
  hide: () => void;
};

let nextId = 1;

/** One short message at a time, shown at the top of the screen (see components/common/ToastHost). */
export const useToastStore = create<ToastState>((set) => ({
  toast: null,
  show: (message, tone = 'info') => set({ toast: { id: nextId++, message, tone } }),
  hide: () => set({ toast: null }),
}));

export const toast = {
  success: (message: string) => useToastStore.getState().show(message, 'success'),
  error: (message: string) => useToastStore.getState().show(message, 'error'),
  info: (message: string) => useToastStore.getState().show(message, 'info'),
};
