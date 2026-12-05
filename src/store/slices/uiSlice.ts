import type { RootState } from '@/store/useRootStore';
import type { StateCreator } from 'zustand';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}

export interface AlertOptions {
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string | null;
  destructive?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export interface UISlice {
  filterSheetOpen: boolean;
  activeGalleryIndex: number;
  attributionImageId: string | null;
  toasts: ToastItem[];
  alert: AlertOptions | null;
  setFilterSheetOpen: (open: boolean) => void;
  setActiveGalleryIndex: (index: number) => void;
  setAttributionImageId: (imageId: string | null) => void;
  showToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  showAlert: (options: AlertOptions) => void;
  hideAlert: () => void;
}

export const createUISlice: StateCreator<RootState, [], [], UISlice> = (set, get) => ({
  filterSheetOpen: false,
  activeGalleryIndex: 0,
  attributionImageId: null,
  toasts: [],
  alert: null,

  setFilterSheetOpen: (filterSheetOpen) => set({ filterSheetOpen }),
  setActiveGalleryIndex: (activeGalleryIndex) => set({ activeGalleryIndex }),
  setAttributionImageId: (attributionImageId) => set({ attributionImageId }),

  showToast: (toast) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 3200);
  },

  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  showAlert: (alert) => set({ alert }),
  hideAlert: () => set({ alert: null }),
});
