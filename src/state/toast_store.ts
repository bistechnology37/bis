'use client';

import { create } from 'zustand';

export type ToastKind = 'info' | 'success' | 'warning' | 'danger';

export interface ToastItem {
  id: string;
  kind: ToastKind;
  title: string;
  description?: string;
  duration_ms: number;
}

interface ToastState {
  toasts: ToastItem[];
  push: (toast: Omit<ToastItem, 'id' | 'duration_ms'> & { duration_ms?: number }) => string;
  dismiss: (id: string) => void;
}

let seq = 0;

export const use_toast_store = create<ToastState>((set) => ({
  toasts: [],
  push: (toast) => {
    const id = `toast-${++seq}`;
    const item: ToastItem = { id, duration_ms: 4500, ...toast };
    set((s) => ({ toasts: [...s.toasts, item] }));
    if (item.duration_ms > 0) {
      setTimeout(() => {
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
      }, item.duration_ms);
    }
    return id;
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

// Convenience helpers so callers don't import the store shape everywhere.
export const toast = {
  success: (title: string, description?: string) =>
    use_toast_store.getState().push({ kind: 'success', title, description }),
  error: (title: string, description?: string) =>
    use_toast_store.getState().push({ kind: 'danger', title, description }),
  info: (title: string, description?: string) =>
    use_toast_store.getState().push({ kind: 'info', title, description }),
  warning: (title: string, description?: string) =>
    use_toast_store.getState().push({ kind: 'warning', title, description }),
};
