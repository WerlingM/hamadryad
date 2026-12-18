import { create } from "zustand";

export interface Toast {
  id: number;
  message: string;
}

interface ToastState {
  toasts: Toast[];
  push: (message: string) => void;
  dismiss: (id: number) => void;
}

const SHOW_MS = 8000;
let nextId = 1;

/** Brief notices for failures no form or panel is showing (see Toaster). */
export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  push: (message) => {
    // The same failure often fires several times at once (e.g. offline); show it once.
    if (get().toasts.some((t) => t.message === message)) return;
    const id = nextId++;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, message }] }));
    setTimeout(() => get().dismiss(id), SHOW_MS);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const toastError = (message: string) => useToastStore.getState().push(message);
